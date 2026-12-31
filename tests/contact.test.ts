import assert from 'node:assert/strict';
import test, { afterEach, beforeEach } from 'node:test';
import { empty, findInvalid, readValues, toMailto } from '../src/contact/message';
import { services, ways } from '../src/content/services';
import { sendMessage } from '../src/contact/send';

const realFetch = globalThis.fetch;
const realError = console.error;
let calls: { url: string; init: RequestInit }[] = [];
let logged: unknown[] = [];
const reply = (answer: () => Promise<Response>) => {
  globalThis.fetch = ((url: string, init: RequestInit) => { calls.push({ url, init }); return answer(); }) as typeof fetch;
};
const sentHeader = (i: number, name: string) => new Headers(calls[i].init.headers).get(name);

beforeEach(() => {
  calls = [];
  logged = [];
  console.error = (...args: unknown[]) => { logged.push(...args); };
  process.env.RESEND_API_KEY = 'test-key';
  process.env.CONTACT_FROM = 'Site <site@example.com>';
  reply(async () => Response.json({ id: '1' }));
});
afterEach(() => { globalThis.fetch = realFetch; console.error = realError; });

const filled = (extra: Record<string, string> = {}) => {
  const data = new FormData();
  Object.entries({ name: 'Maria', email: 'maria@example.com', company: 'Bakery', message: 'We need a site.\nBy May.', seconds: '30', ...extra }).forEach(([k, v]) => data.append(k, v));
  data.append('need', 'Website');
  data.append('need', 'Motion');
  return data;
};

test('a good message is sent once, with a reply address', async () => {
  const state = await sendMessage(empty, filled());
  assert.equal(state.status, 'sent');
  assert.equal(calls.length, 1);
  const body = JSON.parse(String(calls[0].init.body));
  assert.equal(calls[0].url, 'https://api.resend.com/emails');
  assert.deepEqual(body.to, ['office@unfazed.studio']);
  assert.deepEqual(body.reply_to, ['maria@example.com']);
  assert.equal(body.subject, 'New project: Bakery');
  assert.match(body.text, /Needs: Website, Motion/);
  assert.match(body.text, /We need a site\.\nBy May\./);
});

test('the choice from the services page goes along, in one short line', async () => {
  await sendMessage(empty, filled({ pace: 'Monthly care, every month' }));
  assert.match(JSON.parse(String(calls[0].init.body)).text, /Needs: Website, Motion\nChoice: Monthly care, every month\n/);
  await sendMessage(empty, filled({ pace: `a\nb${'x'.repeat(500)}` }));
  assert.match(JSON.parse(String(calls[1].init.body)).text, /\nChoice: a bx{57}\n/);
  await sendMessage(empty, filled());
  assert.doesNotMatch(JSON.parse(String(calls[2].init.body)).text, /Choice/);
});

test('every service and every way to work has its own address for the form', () => {
  for (const list of [services.map((s) => s.id), ways.map((w) => w.id), services.map((s) => s.need)]) assert.equal(new Set(list).size, list.length);
});

test('it never says sent when the email service refuses, fails or is not set up', async () => {
  reply(async () => new Response('no', { status: 422 }));
  assert.equal((await sendMessage(empty, filled())).status, 'failed');
  reply(async () => { throw new TypeError('offline'); });
  assert.equal((await sendMessage(empty, filled())).status, 'failed');
  delete process.env.RESEND_API_KEY;
  const state = await sendMessage(empty, filled());
  assert.equal(state.status, 'failed');
  assert.equal(state.values.message, 'We need a site.\nBy May.', 'what was written comes back');
});

test('trying again cannot deliver the same message twice', async () => {
  await sendMessage(empty, filled());
  await sendMessage(empty, filled({ seconds: '95' }));
  await sendMessage(empty, filled({ message: 'We need a site.\nBy June.' }));
  const [first, again, other] = [0, 1, 2].map((i) => sentHeader(i, 'Idempotency-Key'));
  assert.match(first ?? '', /^[0-9a-f]{64}$/);
  assert.equal(again, first);
  assert.notEqual(other, first);
});

test('the key goes to the email service only, never back to the visitor or into the log', async () => {
  const answers = {
    sent: async () => Response.json({ id: '1' }),
    refused: async () => Response.json({ message: 'test-key is not valid' }, { status: 401 }),
    offline: async () => { throw new TypeError('Bearer test-key could not be sent'); },
  };
  const states = [await sendMessage(empty, filled({ email: '' })), await sendMessage(empty, filled({ seconds: '0' }))];
  for (const answer of Object.values(answers)) {
    reply(answer);
    states.push(await sendMessage(empty, filled()));
  }
  assert.deepEqual(states.map((s) => s.status), ['invalid', 'failed', 'sent', 'failed', 'failed']);
  assert.equal(sentHeader(0, 'Authorization'), 'Bearer test-key');
  assert.ok(logged.length > 0);
  assert.doesNotMatch(JSON.stringify([states, logged.map(String)]), /test-key|site@example\.com/);
});

test('bots are not sent, and are not told that they were', async () => {
  assert.equal((await sendMessage(empty, filled({ website: 'https://spam.example' }))).status, 'failed');
  assert.equal((await sendMessage(empty, filled({ seconds: '0' }))).status, 'failed');
  assert.equal(calls.length, 0);
});

test('a visitor without JavaScript can still send', async () => {
  assert.equal((await sendMessage(empty, filled({ seconds: '' }))).status, 'sent');
});

test('missing and wrong fields are named, and nothing is sent', async () => {
  const state = await sendMessage(empty, filled({ name: '  ', email: 'maria@', message: '' }));
  assert.equal(state.status, 'invalid');
  assert.deepEqual(state.invalid, ['name', 'email', 'message']);
  assert.equal(calls.length, 0);
});

test('ordinary addresses pass, broken ones do not', () => {
  const ok = (email: string) => !findInvalid({ name: 'a', email, message: 'hello' }).length;
  for (const email of ['a@b.gr', 'first.last+tag@mail.example.co.uk', 'μαρία@example.gr']) assert.ok(ok(email), email);
  for (const email of ['', 'a@b', 'a b@c.gr', 'a@b..', '@b.gr', 'a@@b.gr']) assert.ok(!ok(email), email);
});

test('line breaks cannot reach the subject, and long text is cut', () => {
  const v = readValues(filled({ company: 'A\r\nBcc: x@y.zz', message: 'x'.repeat(9000) }));
  assert.equal(v.company, 'A Bcc: x@y.zz');
  assert.equal(v.message.length, 5000);
});

test('the email fallback carries the message', () => {
  const url = new URL(toMailto('office@unfazed.studio', 'New project', readValues(filled())));
  assert.equal(url.pathname, 'office@unfazed.studio');
  assert.equal(url.searchParams.get('subject'), 'New project: Bakery');
  assert.match(url.searchParams.get('body')!, /We need a site/);
});

test('an emoji where the text is cut does not break the email fallback', () => {
  const link = (extra: Record<string, string>) => toMailto('office@unfazed.studio', 'New project', readValues(filled(extra)));
  assert.doesNotThrow(() => link({ company: `${'x'.repeat(159)}🙂` }));
  assert.doesNotThrow(() => link({ message: `${'x'.repeat(1782)}🙂 and more` }));
});
