'use client';
// The rules of the studio. The symbol has three parts and there are three rules: each rule draws its
// part while it is read, and with the last one the symbol is whole.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { Drawing, DRAWN, UNDRAWN } from '@/components/Drawing';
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
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const brushes = el.querySelectorAll('.drawing__brush');
    // On an upright window the symbol stands above the words, so each part is ready while they are still below it.
    const upright = matchMedia('(max-width: 1199.98px) and (max-aspect-ratio: 1/1)');
    const during = (trigger: Element, from: number, to: number, uprightTo: number) => ({ trigger, start: () => `top ${upright.matches ? 92 : from}%`, end: () => `top ${upright.matches ? uprightTo : to}%`, scrub: true, invalidateOnRefresh: true });
    el.querySelectorAll<HTMLElement>('.rule').forEach((rule, i) => {
      gsap.fromTo(brushes[i], UNDRAWN, { ...DRAWN, ease: 'none', scrollTrigger: during(rule, 82, 38, 58) });
      gsap.fromTo(rule, { '--lit': 0 }, { '--lit': 1, ease: 'none', scrollTrigger: during(rule, 82, 52, 66) });
    });
  });

  return (
    <section ref={root} className="rules" aria-labelledby="rules-title">
      <div className="rules__figure"><Drawing /></div>
      <div className="rules__text">
        <Title id="rules-title" className="t-h1">Three rules we never break</Title>
        <ol>
          {RULES.map(([title, text]) => <li key={title} className="rule"><h3 className="t-h2">{title}</h3><p className="t-body-l">{text}</p></li>)}
        </ol>
      </div>
    </section>
  );
}
