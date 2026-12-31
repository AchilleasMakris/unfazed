'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { ButtonFace } from '@/components/Button';
import { hang } from '@/components/hang';
import { keepHello } from '@/contact/hello';
import { Mountain } from './Mountain';

/** A gap in the sentence, as wide as what is written in it. It is no form: what is written goes along inside the browser (contact/hello.ts), never in an address. */
function Gap({ label, value, max, autoComplete, onChange }: { label: string; value: string; max: number; autoComplete: string; onChange: (value: string) => void }) {
  return (
    <label className="gap">
      <span aria-hidden="true">{value || label}</span>
      <input type="text" aria-label={label} placeholder={label} value={value} maxLength={max} autoComplete={autoComplete} enterKeyHint="go" onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

/** The end of the homepage: its headline once more, and now it is about the visitor. The sentence is the start of the contact form. */
export function Yours() {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const go = useRef<HTMLAnchorElement>(null);
  return (
    <section className="g end yours" aria-labelledby="yours-title">
      <div className="tile tile--fit"><h2 id="yours-title" className="end__title" data-lines=""><span className="yours__echo x-l">{'Every brand deserves\u00a0its own\u00a0site.'}</span> <span className="x-xl" style={hang('Now')}>Now, yours.</span></h2></div>
      <div className="end__foot" onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.target instanceof HTMLInputElement) go.current?.click(); }}>
        <div className="tile yours__say"><p className="yours__hello x-m">
          Hi, I’m <Gap label="your name" value={name} max={60} autoComplete="name" onChange={setName} /> and I want a site for <Gap label="your brand" value={company} max={60} autoComplete="organization" onChange={setCompany} />.
        </p></div>
        <Link ref={go} href="/contact" className="btn btn--blue" onClick={() => { if (name.trim() || company.trim()) keepHello({ name: name.trim(), company: company.trim() }); }}><ButtonFace>Let’s go</ButtonFace></Link>
      </div>
      <Mountain alt="A mountain that stands still while the clouds pass" />
    </section>
  );
}
