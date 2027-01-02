import assert from 'node:assert/strict';
import test, { afterEach, beforeEach } from 'node:test';
import worker from '../worker/index';

const realFetch = globalThis.fetch;
let sent = 0;
let allowed = true;
beforeEach(() => { sent = 0; allowed = true; globalThis.fetch = (async () => { sent += 1; return Response.json({ id: '1' }); }) as typeof fetch; });
afterEach(() => { globalThis.fetch = realFetch; });

const FILM = new Uint8Array(1000).map((_, i) => i % 251);
const ASSETS = { fetch: async (r: Request) => (r.url.endsWith('.mp4') ? new Response(FILM, { headers: { 'Content-Type': 'video/mp4' } }) : new Response('no', { status: 404 })) };
const env = { ASSETS, RESEND_API_KEY: 'test-key', CONTACT_FROM: 'site@example.com', RATE_LIMITER: { limit: async () => ({ success: allowed }) } };
const call = (init: RequestInit & { headers?: Record<string, string> } = {}, path = '/api/contact') => {
  const body = new URLSearchParams({ name: 'Maria', email: 'maria@example.com', message: 'We need a site.', seconds: '30' }).toString();
  const request = new Request(`https://site.example${path}`, {
    method: 'POST', body, ...init,
    headers: { Origin: 'https://site.example', Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': String(body.length), ...init.headers },
  });
  return (worker as unknown as { fetch: (r: Request, e: typeof env) => Promise<Response> }).fetch(request, env);
};

test('a brief from our own page is sent', async () => {
  const response = await call();
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'sent', invalid: [] });
  assert.equal(sent, 1);
});

test('other websites, huge messages and too many of them are refused', async () => {
  assert.equal((await call({ headers: { Origin: 'https://other.example' } })).status, 403);
  assert.equal((await call({ headers: { 'Content-Length': '64001' } })).status, 413);
  allowed = false;
  assert.equal((await call()).status, 429);
  assert.equal(sent, 0);
});

test('only a POST to the one address does something', async () => {
  assert.equal((await call({ method: 'GET', body: undefined })).status, 405);
  assert.equal((await call({}, '/api/other')).status, 404);
  assert.equal(sent, 0);
});

test('a visitor without scripts gets a page, and learns what is missing', async () => {
  const good = await call({ headers: { Accept: 'text/html' } });
  assert.match(await good.text(), /Your brief is sent/);
  const bad = await call({ body: 'name=Maria', headers: { Accept: 'text/html', 'Content-Length': '10' } });
  assert.equal(bad.status, 422);
  assert.match(await bad.text(), /add an email address we can reply to, a few words/);
});

test('a film comes in the parts that Safari asks for', async () => {
  const part = async (Range?: string) => {
    const response = await call({ method: 'GET', body: undefined, headers: Range ? { Range } : {} }, '/work/swish/film.mp4');
    return [response.status, response.headers.get('Content-Range'), (await response.arrayBuffer()).byteLength];
  };
  assert.deepEqual(await part(), [200, null, 1000]);
  assert.deepEqual(await part('bytes=0-1'), [206, 'bytes 0-1/1000', 2]);
  assert.deepEqual(await part('bytes=900-'), [206, 'bytes 900-999/1000', 100]);
  assert.deepEqual(await part('bytes=900-5000'), [206, 'bytes 900-999/1000', 100]);
  assert.deepEqual(await part('bytes=-10'), [206, 'bytes 990-999/1000', 10]);
  assert.deepEqual(await part('bytes=1000-'), [416, 'bytes */1000', 0]);
});
