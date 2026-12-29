import type { CSSProperties } from 'react';
import Link from 'next/link';
import { Button } from '@/components/Button';

/** The end of a page: an invitation on blue. `long`: how wide the line is in em, so that it fills the page.
 *  On a phone it is two lines, as large as the title of the page. */
export function Finale({ lines = ['Let’s work', 'together'], long = 12.4 }: { lines?: readonly [string, string]; long?: number }) {
  return (
    <section className="finale on-blue" style={{ '--long': long } as CSSProperties}>
      <h2 className="finale__title t-display">
        <Link href="/contact" tabIndex={-1}>
          <span data-text="">{lines[0]}</span> <span data-text="" data-delay={0.08}>{lines[1]}<span className="c-accent">.</span></span>
        </Link>
      </h2>
      <p className="finale__text t-body-l">Tell us what you are building. We reply within one working day with next steps, timing and a first estimate.</p>
      <Button href="/contact" tone="dark">Start a project</Button>
    </section>
  );
}
