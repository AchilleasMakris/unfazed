'use client';
import { useState } from 'react';
import Image from 'next/image';
import { site } from '@/content/site';

const NOTE = [
  'Hi there, nice to meet you.',
  'I’m the founder of Unfazed. We’re a brand design agency helping ambitious businesses build brands that stand out and mean something.',
  'We turn complex ideas into clear positioning, distinctive identities, and cohesive brand experiences.',
];

/** The founder's photo in the colours of the brand. A button opens the note behind it. */
export function Founder() {
  const [open, setOpen] = useState(false);
  return (
    <figure className={`founder${open ? ' is-open' : ''}`}>
      <div className="founder__photo"><Image src="/founder.jpg" alt={`${site.founder}, ${site.role}`} fill sizes="(max-width: 1199px) 100vw, 46vw" quality={85} /></div>
      <div id="founder-note" className="founder__note on-blue" aria-hidden={!open}>
        {NOTE.map((line, i) => <p key={line} className={i ? 't-body-l' : 't-h4'}>{line}</p>)}
      </div>
      <figcaption className="founder__plate">
        <span><span className="t-h5">{site.founder}</span><span className="t-label c-muted">{site.role}</span></span>
        <button type="button" className="btn btn--blue" aria-expanded={open} aria-controls="founder-note" onClick={() => setOpen(!open)}>
          <span className="t-label">{open ? 'Close' : 'Say hi'}</span>
          <span className="btn__tile" aria-hidden="true"><svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M6 1v10M1 6h10" /></svg></span>
        </button>
      </figcaption>
    </figure>
  );
}
