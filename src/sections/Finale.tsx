import type { CSSProperties } from 'react';
import Link from 'next/link';
import { Button } from '@/components/Button';

/** The end of a page: a blue sheet with an invitation, line by line. The footer comes up over it.
 *  `widest`: how wide the longest line is, in em, so that it fills a phone. */
export function Finale({ lines = ['Let’s', 'work', 'together'], widest = 5.95 }: { lines?: readonly string[]; widest?: number }) {
  return (
    <section className="finale on-blue" style={{ '--lines': lines.length, '--widest': widest } as CSSProperties}>
      <h2 className="finale__title t-display">
        <Link href="/contact" tabIndex={-1}>
          {lines.map((line, i) => <span key={line} data-text="rise" data-delay={i * 0.08}>{line}{i < lines.length - 1 ? ' ' : <span className="c-accent">.</span>}</span>)}
        </Link>
      </h2>
      <div className="finale__side">
        <p className="t-body-l">Tell us what you are building. We reply within one working day with next steps, timing and a first estimate.</p>
        <Button href="/contact" tone="dark">Start a project</Button>
      </div>
    </section>
  );
}
