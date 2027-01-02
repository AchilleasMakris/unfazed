import { sendMessage } from '../src/contact/send';
import type { Field, FormState } from '../src/contact/message';

const MAX_BYTES = 64_000; // the longest brief is far below this
const NAMES: Record<Field, string> = { name: 'your name', email: 'an email address we can reply to', message: 'a few words about the project' };

/** For a visitor without scripts, who leaves the page to send the form. */
function page({ status, invalid }: Pick<FormState, 'status' | 'invalid'>) {
  const text = status === 'sent'
    ? '<h1>Your brief is sent.</h1><p>We reply within one working day.</p><p><a href="/">Back to the website</a></p>'
    : status === 'invalid'
      ? `<h1>Something is missing.</h1><p>Please go back and add ${invalid.map((f) => NAMES[f]).join(', ')}.</p>`
      : '<h1>Your brief was not sent.</h1><p>Please go back and try again, or write to <a href="mailto:office@unfazed.studio">office@unfazed.studio</a>.</p>';
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Unfazed</title><style>body{background:#111318;color:#fff;font:1.125rem/1.5 system-ui,sans-serif;max-width:34rem;margin:18vh auto;padding:0 1.5rem}a{color:inherit}</style>${text}</html>`;
}

const CODES: Partial<Record<FormState['status'], number>> = { sent: 200, invalid: 422 };

function answer(request: Request, state: Pick<FormState, 'status' | 'invalid'>, code = CODES[state.status] ?? 502) {
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  return request.headers.get('Accept')?.includes('application/json')
    ? Response.json({ status: state.status, invalid: state.invalid }, { status: code, headers })
    : new Response(page(state), { status: code, headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' } });
}

async function contact(request: Request, env: Env) {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  const failed = { status: 'failed', invalid: [] } satisfies Pick<FormState, 'status' | 'invalid'>;
  // Only our own pages may send. Every browser says where a form comes from.
  if (request.headers.get('Origin') !== new URL(request.url).origin) return answer(request, failed, 403);
  // Browsers always give the length of a form, so a missing one is not a visitor.
  const length = Number(request.headers.get('Content-Length') ?? NaN);
  if (!(length <= MAX_BYTES)) return answer(request, failed, 413);
  const { success } = await env.RATE_LIMITER.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'unknown' });
  if (!success) return answer(request, failed, 429);

  const data = await request.formData().catch(() => null);
  return data ? answer(request, await sendMessage(data, env)) : answer(request, failed, 400);
}

/** Safari plays a film only when it can ask for a part of it, and Cloudflare always sends whole files. */
async function film(request: Request, env: Env) {
  const range = request.headers.get('Range');
  const whole = await env.ASSETS.fetch(new Request(request.url, { method: request.method, headers: range ? {} : request.headers }));
  const headers = new Headers(whole.headers);
  headers.set('Accept-Ranges', 'bytes');
  const asked = /^bytes=(\d*)-(\d*)$/.exec(range ?? '');
  if (whole.status !== 200 || request.method !== 'GET' || !asked || (!asked[1] && !asked[2])) return new Response(whole.body, { status: whole.status, headers });

  const bytes = await whole.arrayBuffer(); // the films are 1 to 3 MB
  const size = bytes.byteLength;
  const start = asked[1] ? Number(asked[1]) : Math.max(0, size - Number(asked[2])); // "-500" is the last 500
  const end = asked[1] && asked[2] ? Math.min(Number(asked[2]), size - 1) : size - 1;
  if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(bytes.slice(start, end + 1), { status: 206, headers });
}

/** Cloudflare serves the pages and pictures itself. This runs for the addresses in `run_worker_first` (wrangler.jsonc). */
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/contact') return contact(request, env);
    if (pathname.endsWith('.mp4')) return film(request, env);
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
