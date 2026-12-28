'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { BendArrow } from '@/components/Button';
import { href, site, type Dict, type Service } from '@/content';
import { empty, findInvalid, toMailto, type Field } from './message';
import { sendMessage } from './send';

const ORDER: Service['id'][] = ['web', 'identity', 'strategy', 'motion'];

export function Form({ lang, t }: { lang: Dict['lang']; t: Dict['contactPage']['form'] }) {
  const [state, action, sending] = useActionState(sendMessage, empty);
  const [fixed, setFixed] = useState<Field[]>([]); // fields corrected since the last try
  const form = useRef<HTMLFormElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const seconds = useRef<HTMLInputElement>(null);
  const opened = useRef(0);

  useEffect(() => {
    opened.current = performance.now();
    // Links on the services page say which one the visitor was reading.
    const i = ORDER.indexOf(new URLSearchParams(location.search).get('need') as Service['id']);
    const box = i > -1 && form.current?.querySelectorAll<HTMLInputElement>('input[name="need"]')[i];
    if (box) box.checked = true;
  }, []);

  useEffect(() => {
    if (state.status === 'invalid') form.current?.querySelector<HTMLElement>(`[name="${state.invalid[0]}"]`)?.focus();
    if (state.status === 'sent' || state.status === 'failed') result.current?.focus();
  }, [state]);

  if (state.status === 'sent') {
    return (
      <div ref={result} tabIndex={-1} className="form__done" role="status">
        <h2 className="display t-l">{t.sent.title}</h2>
        <p className="lead muted">{t.sent.text}</p>
      </div>
    );
  }

  const v = state.values;
  const wrong = (f: Field) => state.status === 'invalid' && state.invalid.includes(f) && !fixed.includes(f);
  const check = (f: Field) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (wrong(f) && !findInvalid({ name: 'x', email: 'x@x.xx', message: 'xxx', [f]: e.target.value.trim() }).length) setFixed((all) => [...all, f]);
  };
  const props = (f: Field) => ({
    id: f, name: f, defaultValue: v[f], required: true, onChange: check(f),
    'aria-invalid': wrong(f) || undefined, 'aria-describedby': wrong(f) ? `${f}-error` : f === 'message' ? 'message-hint' : undefined,
  });
  const error = (f: Field) => wrong(f) && <p className="field__error" id={`${f}-error`}>{t.errors[f]}</p>;

  return (
    <form
      ref={form} action={action} noValidate className="form" aria-label={t.label}
      onSubmit={() => { setFixed([]); if (seconds.current) seconds.current.value = String(Math.round((performance.now() - opened.current) / 1000)); }}
    >
      {state.status === 'failed' && (
        <div ref={result} tabIndex={-1} className="form__failed" role="alert">
          <p className="form__failedtitle">{t.failed.title}</p>
          <p>{t.failed.text}</p>
          <a className="link" href={toMailto(site.email, t.subject, v)}>{t.failed.link}</a>
        </div>
      )}
      {state.status === 'invalid' && state.invalid.some(wrong) && <p className="form__summary" role="alert">{t.errors.summary}</p>}

      <div className="field"><label htmlFor="name">{t.name}</label><input {...props('name')} type="text" autoComplete="name" maxLength={120} />{error('name')}</div>
      <div className="field"><label htmlFor="email">{t.email}</label><input {...props('email')} type="email" autoComplete="email" inputMode="email" maxLength={254} />{error('email')}</div>
      <div className="field field--wide"><label htmlFor="company">{t.company} <span className="muted">({t.optional})</span></label><input id="company" name="company" type="text" autoComplete="organization" maxLength={160} defaultValue={v.company} /></div>
      <fieldset className="field field--wide needs">
        <legend>{t.need} <span className="muted">({t.optional})</span></legend>
        {t.needs.map((n) => <label key={n} className="need"><input type="checkbox" name="need" value={n} defaultChecked={v.needs.includes(n)} /><span>{n}</span></label>)}
      </fieldset>
      <div className="field field--wide"><label htmlFor="message">{t.message}</label><p className="muted small" id="message-hint">{t.messageHint}</p><textarea {...props('message')} rows={4} maxLength={5000} />{error('message')}</div>
      <div className="form__trap" aria-hidden="true"><label htmlFor="website">Website</label><input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" /></div>
      <input ref={seconds} type="hidden" name="seconds" />

      <div className="form__end field--wide">
        <button type="submit" className="btn" disabled={sending} aria-busy={sending || undefined}><span>{sending ? t.sending : t.send}</span><BendArrow /></button>
        <p className="muted small">{t.privacy} <Link className="link" href={href(lang, '/legal#privacy')}>{t.privacyLink}</Link></p>
      </div>
    </form>
  );
}
