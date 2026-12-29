'use client';
import { useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Question } from '@/content';

export function Questions({ items }: { items: readonly Question[] }) {
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set([0]));
  const toggle = (i: number) => setOpen((all) => { const next = new Set(all); if (!next.delete(i)) next.add(i); return next; });
  return (
    <ul className="faq__list" onTransitionEnd={(e) => { if (e.propertyName === 'grid-template-rows') ScrollTrigger.refresh(); }}>
      {items.map(({ q, a }, i) => {
        const on = open.has(i);
        return (
          <li key={q} className={`faq__item${on ? ' is-open' : ''}`}>
            <h3 className="faq__q">
              <button type="button" aria-expanded={on} aria-controls={`answer-${i}`} onClick={() => toggle(i)}>
                <span className="faq__number t-label c-muted" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <span className="faq__text t-h6">{q}</span>
                <span className="faq__icon" aria-hidden="true" />
              </button>
            </h3>
            <div id={`answer-${i}`} className="faq__answer" inert={!on}><div><p className="t-body c-muted">{a}</p></div></div>
          </li>
        );
      })}
    </ul>
  );
}
