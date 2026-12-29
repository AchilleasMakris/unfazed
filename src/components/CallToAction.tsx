'use client';
import { useRef } from 'react';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { Button } from './Button';

/** The large blue invitation that closes most pages. Its corner straightens from the bend of the symbol. */
export function CallToAction({ first = 'Let’s work', second = 'together' }: { first?: string; second?: string }) {
  const panel = useRef<HTMLDivElement>(null);
  usePage(() => {
    const el = panel.current;
    if (!el || prefersReducedMotion()) return;
    gsap.fromTo(el, { '--bend': '620px' }, { '--bend': '24px', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 15%', scrub: true } });
  });
  return (
    <section className="cta">
      <div ref={panel} className="cta__panel on-blue">
        <h2 className="cta__title t-display"><span data-text="rise">{first}</span> <span data-text="rise" data-delay="0.15">{second}<span className="c-accent">.</span></span></h2>
        <div className="cta__side">
          <p className="t-body-l">Tell us what you are building. We reply within one working day with next steps, timing and a first estimate.</p>
          <Button href="/contact" tone="dark">Start a project</Button>
        </div>
      </div>
    </section>
  );
}
