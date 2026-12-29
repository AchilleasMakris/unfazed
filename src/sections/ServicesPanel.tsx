'use client';
// The services on the homepage. On a wide window one picture fills the left side and the names stand
// next to it: point at a name to see it. On a smaller one each name opens its own text and picture.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Button } from '@/components/Button';
import { services } from '@/content/services';
import { prefersReducedMotion } from '@/engine';
import { watchHeight } from '@/engine/grow';
import { usePage, useScripts } from '@/engine/next';
import { ServiceArt } from './ServiceArt';
import { pictureStack } from './stack';

const WIDE = '(min-width: 1200px)';

export function ServicesPanel() {
  const root = useRef<HTMLElement>(null);
  const stack = useRef<ReturnType<typeof pictureStack>>(undefined);
  const [open, setOpen] = useState<readonly number[]>([0]);
  const ready = useScripts(); // without them every text is open
  const front = open.at(-1) ?? 0; // the one that shows on a wide window

  const show = (i: number) => { if (open.length !== 1 || open[0] !== i) setOpen([i]); };
  const press = (i: number) => {
    if (matchMedia(WIDE).matches) show(i);
    else setOpen(open.includes(i) ? open.filter((x) => x !== i) : [...open, i]);
  };

  // On a wide window one is always open. A smaller one can have closed them all.
  useEffect(() => {
    const wide = matchMedia(WIDE);
    const change = () => {
      stack.current?.clear();
      stack.current = undefined;
      if (wide.matches) setOpen((all) => [all.at(-1) ?? 0]);
    };
    wide.addEventListener('change', change);
    return () => { wide.removeEventListener('change', change); stack.current?.clear(); stack.current = undefined; };
  }, []);

  // Before the new state is painted, so a picture never shows for one frame and then opens.
  const last = useRef(front);
  useLayoutEffect(() => {
    if (last.current === front) return;
    const arts = root.current?.querySelectorAll<HTMLElement>('.art');
    if (arts && matchMedia(WIDE).matches && !prefersReducedMotion()) (stack.current ??= pictureStack(arts[last.current])).show(arts[front]);
    last.current = front;
  }, [front]);

  // The pictures load a little before someone can point at them.
  usePage(() => {
    const images = root.current?.querySelectorAll('img');
    const stop = watchHeight(root.current);
    ScrollTrigger.create({ trigger: root.current, start: 'top 250%', once: true, onEnter: () => images?.forEach((image) => { image.loading = 'eager'; }) });
    return stop;
  });

  return (
    <section ref={root} className="services" aria-labelledby="services-title">
      <h2 id="services-title" className="t-h5">What we do</h2>
      <ul className="services__list">
        {services.map((s, i) => {
          const on = open.includes(i);
          return (
            <li key={s.id} className={`services__item${on ? ' is-open' : ''}${i === front ? ' is-front' : ''}`}>
              <h3>
                <button
                  type="button" className="services__tab t-h2" aria-expanded={on} aria-controls={`service-${s.id}`} onClick={() => press(i)}
                  onPointerMove={(e) => { if (e.pointerType === 'mouse' && matchMedia(WIDE).matches && !ScrollTrigger.isScrolling()) show(i); }}
                  onFocus={(e) => { if (matchMedia(WIDE).matches && e.currentTarget.matches(':focus-visible')) show(i); }}
                >
                  {s.name}
                  <span className="faq__icon" aria-hidden="true" />
                </button>
              </h3>
              <div id={`service-${s.id}`} className="services__body" inert={ready && !on}>
                <div className="services__fold">
                  <div className="services__words">
                    <p className="t-body-l">{s.short}</p>
                    <p className="t-label c-muted">{s.chips.join(', ')}</p>
                  </div>
                  <ServiceArt id={s.id} className={on ? 'is-on' : ''} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <Button href="/services">See all services</Button>
    </section>
  );
}
