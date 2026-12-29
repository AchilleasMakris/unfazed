'use client';
import { useRef, useState } from 'react';
import type { Question } from '@/content';
import { watchHeight } from '@/engine/grow';
import { usePage, useScripts } from '@/engine/next';

export function Questions({ items }: { items: readonly Question[] }) {
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set([0]));
  const list = useRef<HTMLUListElement>(null);
  const ready = useScripts(); // without them every answer is open
  usePage(() => watchHeight(list.current));
  const toggle = (i: number) => setOpen((all) => { const next = new Set(all); if (!next.delete(i)) next.add(i); return next; });
  return (
    <ul ref={list} className="faq__list">
      {items.map(({ q, a }, i) => {
        const on = open.has(i);
        return (
          <li key={q} className={`faq__item${on ? ' is-open' : ''}`}>
            <h3 className="faq__q">
              <button type="button" aria-expanded={on} aria-controls={`answer-${i}`} onClick={() => toggle(i)}>
                <span className="faq__text t-h5">{q}</span>
                <span className="faq__icon" aria-hidden="true" />
              </button>
            </h3>
            <div id={`answer-${i}`} className="faq__answer" inert={ready && !on}><div><p className="t-body c-muted">{a}</p></div></div>
          </li>
        );
      })}
    </ul>
  );
}
