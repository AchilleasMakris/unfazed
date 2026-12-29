'use client';
import { useRef, useState } from 'react';
import Image from 'next/image';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { site } from '@/content/site';
import { isCalm, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

const NOTE = [
  'Hi there, nice to meet you.',
  'I’m the founder of Unfazed. We’re a brand design agency helping ambitious businesses build brands that stand out and mean something.',
  'We turn complex ideas into clear positioning, distinctive identities, and cohesive brand experiences.',
];

const FAR = 4000;
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** The founder's photo in the colours of the brand, with the lanes of the symbol around it. A button opens the note behind it. */
export function Founder() {
  const [open, setOpen] = useState(false);
  const place = useRef<HTMLDivElement>(null);

  // The lanes run in from the right, around the corner and down, as far as the page has scrolled.
  usePage(() => {
    const el = place.current;
    if (!el || prefersReducedMotion() || isCalm()) return;
    const lanes = el.querySelector<HTMLElement>('.founder__lanes')!;
    let w = 0, r = 0; // from the edge of the lanes: the width, and the point the corner turns around
    const run = (scroll: ScrollTrigger) => {
      const tip = innerHeight * 0.66 - (scroll.start + innerHeight - scroll.scroll()); // how far down the lanes should be
      const before = clamp((tip + innerHeight * 0.34) / (r + innerHeight * 0.34)) * (w - r + (Math.PI / 2) * r); // the way to the end of the corner
      const right = [[w, -9], [w, FAR]];
      let shape: number[][];
      if (before < w - r) shape = [[w - before, -9], ...right, [w - before, FAR]];
      else if (tip < r) {
        const angle = (before - (w - r)) / r;
        shape = [[r, r], [r - FAR * Math.sin(angle), r - FAR * Math.cos(angle)], ...(angle > Math.PI / 4 ? [[-FAR, -FAR]] : []), [r, -FAR], ...right, [r, FAR]];
      } else shape = [[-9, -9], ...right, [r, FAR], [r, tip], [-9, tip]];
      lanes.style.clipPath = `polygon(${shape.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join()})`;
    };
    ScrollTrigger.create({
      trigger: lanes, start: 'top bottom', end: 'bottom top', onUpdate: run,
      onRefresh: (self) => { w = lanes.offsetWidth; r = parseFloat(getComputedStyle(lanes.firstElementChild!).borderTopLeftRadius); run(self); },
    });
    return () => lanes.removeAttribute('style');
  });

  return (
    <div ref={place} className="founder-place">
    <div className="founder__lanes" aria-hidden="true"><i /><i /></div>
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
    </div>
  );
}
