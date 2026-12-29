'use client';
// The rules of the studio. The symbol has three parts and there are three rules: each rule draws its
// part while it is read, and with the last one the symbol is whole.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { CORNER, INNER, OUTER } from '@/components/symbol';
import { Title } from '@/components/Title';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

const RULES = [
  ['Same people, start to finish', 'The people in the pitch are the people doing the work. No handoffs, no account layers.'],
  ['One idea, defended hard', 'Every project gets one idea we can explain in a sentence, and every decision is checked against it.'],
  ['Built to be handed over', 'Toolkits, templates and an editable Framer site, so your team can run the brand without us.'],
] as const;

// The shape of each part, and the line in the middle of it that draws it.
const line = (radius: number) => `M-100 ${-78 + radius}H-59A${radius} ${radius} 0 0 0 ${-59 + radius} -78V-104`;
const PARTS = [{ shape: INNER, way: line(21), width: 20 }, { shape: OUTER, way: line(44), width: 20 }, { shape: CORNER, way: line(85), width: 60 }];

export function Rules() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const brushes = el.querySelectorAll('.rules__brush');
    // On an upright window the symbol stands above the words, so each part is ready while they are still below it.
    const upright = matchMedia('(max-width: 1199.98px) and (max-aspect-ratio: 1/1)');
    const during = (trigger: Element, from: number, to: number, uprightTo: number) => ({ trigger, start: () => `top ${upright.matches ? 92 : from}%`, end: () => `top ${upright.matches ? uprightTo : to}%`, scrub: true, invalidateOnRefresh: true });
    el.querySelectorAll<HTMLElement>('.rule').forEach((rule, i) => {
      gsap.fromTo(brushes[i], { strokeDashoffset: 1.02, autoRound: false }, { strokeDashoffset: 0, autoRound: false, ease: 'none', scrollTrigger: during(rule, 82, 38, 58) });
      gsap.fromTo(rule, { '--lit': 0 }, { '--lit': 1, ease: 'none', scrollTrigger: during(rule, 82, 52, 66) });
    });
  });

  return (
    <section ref={root} className="rules" aria-labelledby="rules-title">
      <div className="rules__figure" aria-hidden="true">
        <svg viewBox="-97 -101 119 102" focusable="false">
          {PARTS.map(({ way, width }, i) => (
            <mask key={way} id={`rule-${i}`} maskUnits="userSpaceOnUse" x="-100" y="-104" width="125" height="108"><path className="rules__brush" d={way} pathLength={1} fill="none" stroke="#fff" strokeWidth={width} strokeDasharray="1.01 2" /></mask>
          ))}
          {PARTS.map(({ shape }, i) => <g key={i}><path className="rules__outline" d={shape} /><path className="rules__part" d={shape} mask={`url(#rule-${i})`} /></g>)}
        </svg>
      </div>
      <div className="rules__text">
        <Title id="rules-title" className="t-h1">Three rules we never break</Title>
        <ol>
          {RULES.map(([title, text]) => <li key={title} className="rule"><h3 className="t-h2">{title}</h3><p className="t-body-l">{text}</p></li>)}
        </ol>
      </div>
    </section>
  );
}
