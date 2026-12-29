'use client';
// The three rules of the studio, one large line after another. A line draws itself above each rule
// and the rule comes to full strength while it is read.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { Title } from '@/components/Title';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

const RULES = [
  ['Same people, start to finish', 'The people in the pitch are the people doing the work. No handoffs, no account layers.'],
  ['One idea, defended hard', 'Every project gets one idea we can explain in a sentence, and every decision is checked against it.'],
  ['Built to be handed over', 'Toolkits, templates and an editable Framer site, so your team can run the brand without us.'],
] as const;

export function Rules() {
  const root = useRef<HTMLElement>(null);
  usePage(() => {
    if (prefersReducedMotion()) return;
    root.current?.querySelectorAll('.rule').forEach((rule) => gsap.fromTo(rule, { '--lit': 0 }, { '--lit': 1, ease: 'none', scrollTrigger: { trigger: rule, start: 'top 96%', end: 'top 68%', scrub: true } }));
  });
  return (
    <section ref={root} className="rules on-light" aria-labelledby="rules-title">
      <Title id="rules-title" className="t-h1">Three rules we never break</Title>
      <ol>
        {RULES.map(([title, text]) => <li key={title} className="rule"><h3 className="t-h2">{title}</h3><p className="t-body-l">{text}</p></li>)}
      </ol>
    </section>
  );
}
