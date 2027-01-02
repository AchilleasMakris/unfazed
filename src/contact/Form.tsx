'use client';
import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ButtonFace } from '@/components/Button';
import { services, ways } from '@/content/services';
import { site } from '@/content/site';
import { useScripts } from '@/engine/next';
import { takeHello } from './hello';
import { empty, findInvalid, readValues, toMailto, type Field, type FormState } from './message';

const NEEDS = [...services.map((s) => s.need), 'Not sure yet'];
const ERRORS: Record<Field, string> = {
  name: 'Please add your name.',
  email: 'Please add an email address we can reply to.',
  message: 'Please tell us a little about the project.',
};

/** When the network drops, the form says so and keeps what was written. */
async function safeSend(_: FormState, data: FormData): Promise<FormState> {
  const values = readValues(data), invalid = findInvalid(values);
  if (invalid.length) return { status: 'invalid', invalid, values }; // no need to ask the server
  try {
    const response = await fetch('/api/contact', { method: 'POST', body: data, headers: { Accept: 'application/json' } });
    const answer = (await response.json()) as Pick<FormState, 'status' | 'invalid'>;
    return { status: answer.status, invalid: answer.invalid, values };
  } catch {
    return { status: 'failed', invalid: [], values };
  }
}

/** As long as the website cannot send email itself, the visitor's email app opens with everything in it. */
async function handOver(_: FormState, data: FormData): Promise<FormState> {
  const values = readValues(data), invalid = findInvalid(values);
  if (invalid.length) return { status: 'invalid', invalid, values };
  location.href = toMailto(site.email, 'New project', values);
  return { status: 'handed', invalid: [], values };
}

const never = () => () => {};

export function Form({ sends }: { sends: boolean }) {
  // Without scripts the browser sends the form to the Worker by itself (worker/index.ts).
  const ready = useScripts();
  const [state, action, sending] = useActionState(sends ? safeSend : handOver, empty);
  const [fixed, setFixed] = useState<Field[]>([]); // fields corrected since the last try
  const form = useRef<HTMLFormElement>(null);
  // A button on the services page brings its choice along: /contact?need=web-apps or ?pace=care
  const asked = new URLSearchParams(useSyncExternalStore(never, () => location.search, () => ''));
  const need = services.find((s) => s.id === asked.get('need'))?.need;
  const [dropped, setDropped] = useState(false);
  const way = dropped ? undefined : ways.find((w) => w.id === asked.get('pace'));
  const seconds = useRef<HTMLInputElement>(null);
  const opened = useRef(0);

  useEffect(() => {
    opened.current = performance.now();
    const hello = takeHello(); // from the sentence at the end of the homepage
    if (hello) for (const [field, text] of Object.entries(hello)) {
      const input = form.current?.querySelector<HTMLInputElement>(`[name="${field}"]`);
      if (input && !input.value) input.value = text;
    }
  }, []);
  useEffect(() => {
    if (state.status === 'invalid') form.current?.querySelector<HTMLElement>(`[name="${state.invalid[0]}"]`)?.focus();
  }, [state]);

  useEffect(() => {
    // The choice is there as the page comes, and does not play.
    const root = document.documentElement;
    root.classList.add('is-placing');
    form.current?.querySelectorAll<HTMLInputElement>('[name="need"]').forEach((box) => { if (box.value === need) box.checked = true; });
    void root.offsetWidth;
    root.classList.remove('is-placing');
  }, [need]);

  const { values: v, status } = state;
  const sent = status === 'sent';
  const wrong = (f: Field) => status === 'invalid' && state.invalid.includes(f) && !fixed.includes(f);
  const check = (f: Field) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (wrong(f) && !findInvalid({ name: 'x', email: 'x@x.xx', message: 'xxx', [f]: e.target.value.trim() }).length) setFixed((all) => [...all, f]);
  };
  const props = (f: Field) => ({
    name: f, defaultValue: v[f], required: true, onChange: check(f), readOnly: sent,
    'aria-invalid': wrong(f) || undefined, 'aria-describedby': wrong(f) ? `${f}-error` : undefined,
  });
  // Enter goes on to the next answer. Only the button sends.
  const next = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    e.preventDefault();
    const order = ['name', 'email', 'company', 'message'];
    form.current?.querySelector<HTMLElement>(`[name="${order[order.indexOf(e.currentTarget.name) + 1]}"]`)?.focus();
  };
  const error = (f: Field) => wrong(f) && <span className="field__error t-caption" id={`${f}-error`}>{f === 'email' && v.email ? 'This address looks incomplete. Please check it.' : ERRORS[f]}</span>;

  return (
    <form
      ref={form} {...(ready ? { action } : { action: '/api/contact', method: 'post' })} noValidate className="form" aria-label="Project brief"
      onSubmit={(e) => {
        if (sending || sent) { e.preventDefault(); return; }
        setFixed([]);
        if (seconds.current) seconds.current.value = String(Math.round((performance.now() - opened.current) / 1000));
      }}
    >
      {way && (
        <div className="form__pace t-label">
          <span><span className="c-muted">Your choice:</span> {way.name}, {way.time.toLowerCase()}</span>
          {!sent && <button type="button" onClick={() => { setDropped(true); form.current?.querySelector<HTMLElement>('[name="name"]')?.focus(); }}>Remove<span className="sr-only"> this choice</span></button>}
          <input type="hidden" name="pace" value={`${way.name}, ${way.time.toLowerCase()}`} />
        </div>
      )}
      <div className="form__pair">
        <label className="tile field"><span className="t-label c-muted">Your name *</span><input {...props('name')} enterKeyHint="next" onKeyDown={next} type="text" autoComplete="name" maxLength={120} placeholder="Jane Doe" />{error('name')}</label>
        <label className="tile field"><span className="t-label c-muted">Email *</span><input {...props('email')} enterKeyHint="next" onKeyDown={next} type="email" autoComplete="email" inputMode="email" maxLength={254} placeholder="jane@brand.com" />{error('email')}</label>
      </div>
      <label className="tile field"><span className="t-label c-muted">Company / brand</span><input name="company" enterKeyHint="next" onKeyDown={next} type="text" autoComplete="organization" maxLength={160} defaultValue={v.company} readOnly={sent} placeholder="Acme Studio" /></label>
      <div className="needs" role="group" aria-labelledby="needs-title">
        <div className="tile"><p id="needs-title" className="t-label c-muted">What do you need?</p></div>
        {NEEDS.map((n) => <label key={n} className="need t-label"><input type="checkbox" name="need" value={n} defaultChecked={v.needs.includes(n)} /><span>{n}</span></label>)}
      </div>
      <label className="tile field field--tall"><span className="t-label c-muted">Tell us about the project *</span><textarea {...props('message')} maxLength={5000} placeholder="Goals, timing, anything we should know" />{error('message')}</label>
      <div className="form__trap" aria-hidden="true"><label>Website<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label></div>
      <input ref={seconds} type="hidden" name="seconds" />

      <div className="form__end">
        <button type="submit" className={`btn btn--blue btn--send${sending ? ' is-sending' : ''}${sent ? ' is-sent' : ''}${status === 'failed' && !sending ? ' is-failed' : ''}`} aria-disabled={sending || sent || undefined}>
          <ButtonFace>{sending ? 'Sending…' : sent ? 'Sent. We’ll reply within one working day' : status === 'failed' ? 'Try again' : sends || !ready ? 'Send brief' : 'Open in your email app'}</ButtonFace>
        </button>
        {!sent && <div className="tile"><p className="x-xs c-muted">We reply within one working day. <Link className="text-link" href="/legal#privacy" target="_blank" rel="noopener">Privacy policy<span className="sr-only"> (opens in a new tab)</span></Link></p></div>}
      </div>
      <div role="status">
        {sent && <span className="sr-only">Your brief is sent.</span>}
        {status === 'handed' && (
          <div className="tile"><p className="form__failed x-xs">Your email app opens with your brief. Press send there. Nothing opened? Write to <a href={`mailto:${site.email}`}>{site.email}</a>.</p></div>
        )}
        {status === 'failed' && !sending && (
          <div className="tile"><p className="form__failed x-xs">Your brief was not sent. Press the button to try again, or <a href={toMailto(site.email, 'New project', v)}>open it in your email app</a>.</p></div>
        )}
      </div>
    </form>
  );
}
