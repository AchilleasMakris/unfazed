import assert from 'node:assert/strict';
import test, { afterEach, beforeEach } from 'node:test';
import { empty, findInvalid, readValues, toMailto } from '../src/views/contact/message';
import { sendMessage } from '../src/views/contact/send';

const realFetch = globalThis.fetch;
const realError = console.error;
let calls: { url: string; init: RequestInit }[] = [];
const reply = (answer: () => Promise<Response>) => { globalThis.fetch = ((url: string, init: RequestInit) => { calls.push({ url, init }); return answer(); }) as typeof fetch; };

beforeEach(() => {
  calls = [];
  console.error = () => {};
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
