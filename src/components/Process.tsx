'use client';
import { useRef, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { usePage } from '@/engine/next';
import { ease, prefersReducedMotion } from '@/engine';
import type { Dict } from '@/content';
import { Lines } from './Lines';

const WEEKS = 8;

/** Five stages on a real week chart. The last one turns the corner and carries on. */
export function Process({ process }: { process: Dict['process'] }) {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    el.querySelectorAll<HTMLElement>('[data-bar]').forEach((bar) => {
      const st = { trigger: bar.closest('li')!, start: 'top 78%', once: true };
      if (!bar.dataset.open) {
        gsap.fromTo(bar, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: ease.bend, scrollTrigger: st });
        return;
      }
      // Along the row first, then up the side.
      gsap.timeline({ scrollTrigger: st })
        .fromTo(bar, { clipPath: 'inset(78% 100% 0% 0%)' }, { clipPath: 'inset(78% 0% 0% 0%)', duration: 0.8, ease: 'power2.in' })
        .to(bar, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power3.out' });
    });
  });

  return (
    <section ref={root} className="process section" data-theme="light">
      <div className="wrap">
        <div className="grid process__head">
          <h2 className="display t-xl" data-split><Lines lines={process.title} /></h2>
          <p className="lead muted" data-reveal>{process.intro}</p>
        </div>
        <div className="process__chart">
          <div className="process__weeks" aria-hidden="true">
            <span>{process.week}</span>
            <ol>{Array.from({ length: WEEKS }, (_, i) => <li key={i}>{i + 1}</li>)}</ol>
          </div>
          <ol className="process__stages">
            {process.stages.map((s) => (
              <li key={s.name}>
                <div className="process__text">
                  <h3 className="display t-m">{s.name}</h3>
                  <p className="muted">{s.text}</p>
                  <p className="small process__when">{s.when}</p>
                </div>
                <div className="process__track" aria-hidden="true">
                  <span
                    data-bar data-open={s.open ? '1' : undefined}
                    className={s.open ? 'process__bar process__bar--open' : 'process__bar'}
                    style={{ '--from': s.from / WEEKS, '--to': s.to / WEEKS } as CSSProperties}
                  />
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
