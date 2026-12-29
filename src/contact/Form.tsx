'use client';
import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ButtonFace } from '@/components/Button';
import { Drawing } from '@/components/Drawing';
import { services, ways } from '@/content/services';
import { site } from '@/content/site';
import { prefersReducedMotion } from '@/engine';
import { useScripts } from '@/engine/next';
import { empty, findInvalid, readValues, toMailto, type Field, type FormState } from './message';
import { sendMessage } from './send';

const NEEDS = [...services.map((s) => s.need), 'Not sure yet'];
const ERRORS: Record<Field, string> = {
  name: 'Please add your name.',
  email: 'Please add an email address we can reply to.',
  message: 'Please tell us a little about the project.',
};

/** When the network drops, the form says so and keeps what was written. */
async function safeSend(state: FormState, data: FormData): Promise<FormState> {
  const values = readValues(data), invalid = findInvalid(values);
  if (invalid.length) return { status: 'invalid', invalid, values }; // no need to ask the server
  try {
    return await sendMessage(state, data);
  } catch {
    return { status: 'failed', invalid: [], values };
  }
}

/** How much of each part of the symbol is drawn: who is writing, what they need, and the message. */
function progress(form: HTMLFormElement) {
  const v = readValues(new FormData(form)), wrong = findInvalid(v);
  return [(v.name ? 0.5 : 0) + (wrong.includes('email') ? 0 : 0.5), v.needs.length || v.pace ? 1 : 0, Math.min(1, v.message.length / 80)];
}

function draw(form: HTMLFormElement, sent: boolean) {
  const parts = sent ? [1, 1, 1] : progress(form);
  document.querySelectorAll('.contact .drawing').forEach((drawing) => {
    drawing.classList.toggle('is-lit', sent); // the light runs through it once
    drawing.querySelectorAll('.drawing__brush').forEach((brush, i) => gsap.to(brush, { strokeDashoffset: 1.02 * (1 - parts[i]), autoRound: false, duration: prefersReducedMotion() ? 0 : 0.9, ease: 'power3.out', overwrite: true }));
  });
}

const never = () => () => {};

export function Form() {
  // The page is sent with the server action itself, so the form also works without scripts.
  const ready = useScripts();
  const [state, action, sending] = useActionState(ready ? safeSend : sendMessage, empty, '/contact');
  const [fixed, setFixed] = useState<Field[]>([]); // fields corrected since the last try
  const form = useRef<HTMLFormElement>(null);
  // A button on the services page brings its choice along: /contact?need=web-design or ?pace=sprint
  const asked = new URLSearchParams(useSyncExternalStore(never, () => location.search, () => ''));
  const need = services.find((s) => s.id === asked.get('need'))?.need;
  const [dropped, setDropped] = useState(false);
  const way = dropped ? undefined : ways.find((w) => w.id === asked.get('pace'));
  const seconds = useRef<HTMLInputElement>(null);
  const opened = useRef(0);

  useEffect(() => { opened.current = performance.now(); }, []);
  useEffect(() => {
    if (state.status === 'invalid') form.current?.querySelector<HTMLElement>(`[name="${state.invalid[0]}"]`)?.focus();
  }, [state]);

  useEffect(() => {
    form.current?.querySelectorAll<HTMLInputElement>('[name="need"]').forEach((box) => { if (box.value === need) box.checked = true; });
  }, [need]);
  useEffect(() => { if (form.current) draw(form.current, state.status === 'sent'); }, [state, need, way]);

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
  const error = (f: Field) => wrong(f) && <span className="field__error t-label" id={`${f}-error`}>{f === 'email' && v.email ? 'This address looks incomplete. Please check it.' : ERRORS[f]}</span>;

  return (
    <form
      ref={form} action={action} noValidate className="form" aria-label="Project brief"
      onInput={(e) => !sent && draw(e.currentTarget, false)}
      onSubmit={(e) => {
        if (sending || sent) { e.preventDefault(); return; }
        setFixed([]);
        if (seconds.current) seconds.current.value = String(Math.round((performance.now() - opened.current) / 1000));
      }}
    >
      {way && (
        <div className="form__pace t-label">
          <span><span className="c-muted">Your pace:</span> {way.name}, {way.time.toLowerCase()}</span>
          {!sent && <button type="button" onClick={() => { setDropped(true); form.current?.querySelector<HTMLElement>('[name="name"]')?.focus(); }}>Remove<span className="sr-only"> this pace</span></button>}
          <input type="hidden" name="pace" value={`${way.name}, ${way.time.toLowerCase()}`} />
        </div>
      )}
      <div className="form__pair">
        <label className="field"><span className="t-label c-muted">Your name *</span><input {...props('name')} type="text" autoComplete="name" maxLength={120} placeholder="Jane Doe" />{error('name')}</label>
        <label className="field"><span className="t-label c-muted">Email *</span><input {...props('email')} type="email" autoComplete="email" inputMode="email" maxLength={254} placeholder="jane@brand.com" />{error('email')}</label>
      </div>
      <label className="field"><span className="t-label c-muted">Company / brand</span><input name="company" type="text" autoComplete="organization" maxLength={160} defaultValue={v.company} readOnly={sent} placeholder="Acme Studio" /></label>
      <fieldset className="needs">
        <legend className="t-label">What do you need?</legend>
        <div className="needs__list">
          {NEEDS.map((n) => <label key={n} className="need t-label"><input type="checkbox" name="need" value={n} defaultChecked={v.needs.includes(n)} /><span>{n}</span></label>)}
        </div>
      </fieldset>
      <label className="field"><span className="t-label c-muted">Tell us about the project *</span><textarea {...props('message')} maxLength={5000} placeholder="Goals, timing, anything we should know" />{error('message')}</label>
      <div className="form__trap" aria-hidden="true"><label>Website<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label></div>
      <input ref={seconds} type="hidden" name="seconds" />

      <div className={`form__end${sent ? ' form__end--sent' : ''}`}>
        <button type="submit" className={`btn btn--blue btn--send${sending ? ' is-sending' : ''}${sent ? ' is-sent' : ''}${status === 'failed' && !sending ? ' is-failed' : ''}`} aria-disabled={sending || sent || undefined}>
          <ButtonFace>{sending ? 'Sending…' : sent ? 'Thank you — we’ll reply within a day' : status === 'failed' ? 'Try again' : 'Send brief'}</ButtonFace>
        </button>
        {!sent && <p className="t-label c-muted">We reply within one working day.<br /><Link className="ink-link" href="/legal#privacy">Privacy policy</Link></p>}
        <Drawing />
      </div>
      <div role="status">
        {sent && <span className="sr-only">Your brief is sent.</span>}
        {status === 'failed' && !sending && (
          <p className="form__failed t-body">Your brief was not sent. Press the button to try again, or <a href={toMailto(site.email, 'New project', v)}>open it in your email app</a>.</p>
        )}
      </div>
    </form>
  );
}
