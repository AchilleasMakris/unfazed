import type { CSSProperties } from 'react';
import Link from 'next/link';
import { Button } from '@/components/Button';

/** The end of a page: a blue sheet with an invitation. The footer comes up over it. */
export function Finale({ title = 'Let’s work together' }: { title?: string }) {
  const words = title.split(' ');
  return (
    <section className="finale on-blue" style={{ '--lines': words.length } as CSSProperties}>
      <h2 className="finale__title t-display">
        <Link href="/contact" tabIndex={-1}>
          {words.map((word, i) => <span key={word} data-text="rise" data-delay={i * 0.08}>{word}{i < words.length - 1 ? ' ' : <span className="c-accent">.</span>}</span>)}
        </Link>
      </h2>
      <div className="finale__side">
        <p className="t-body-l">Tell us what you are building. We reply within one working day with next steps, timing and a first estimate.</p>
        <Button href="/contact" tone="dark">Start a project</Button>
      </div>
    </section>
  );
}
