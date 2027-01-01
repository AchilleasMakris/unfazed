'use client';
import { useState } from 'react';
import type { Question } from '@/content';
import { useScripts } from '@/engine/next';

export function Questions({ items }: { items: readonly Question[] }) {
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set([0]));
  const ready = useScripts(); // without them every answer is open
  const toggle = (i: number) => setOpen((all) => { const next = new Set(all); if (!next.delete(i)) next.add(i); return next; });
  return (
    <ul className="faq__list">
      {items.map(({ q, a }, i) => {
        const on = open.has(i);
        return (
          <li key={q} className={`faq__item${on ? ' is-open' : ''}`}>
            <h3 className="faq__q">
              <button type="button" aria-expanded={on} aria-controls={`answer-${i}`} onClick={() => toggle(i)}>
                <span className="x-s">{q}</span>
                <span className="faq__icon" aria-hidden="true"><span className="faq__fill" /></span>
              </button>
            </h3>
            <div id={`answer-${i}`} className="faq__answer" inert={ready && !on}><div><div className="faq__words"><p className="x-xs c-muted">{a}</p></div></div></div>
          </li>
        );
      })}
    </ul>
  );
}
