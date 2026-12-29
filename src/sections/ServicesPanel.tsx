'use client';
// The services on the homepage. On a wide window one picture fills the left side and the names stand
// next to it: point at a name to see it. On a smaller one each name opens its own text and picture.
import { useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Button } from '@/components/Button';
import { services } from '@/content/services';
import { usePage } from '@/engine/next';
import { ServiceArt } from './ServiceArt';

const WIDE = '(min-width: 1200px)';

export function ServicesPanel() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<readonly number[]>([0]);
  const front = open.at(-1) ?? 0; // the one that shows on a wide window

  const show = (i: number) => { if (open.length !== 1 || open[0] !== i) setOpen([i]); };
  const press = (i: number) => {
    if (matchMedia(WIDE).matches) show(i);
    else setOpen(open.includes(i) ? open.filter((x) => x !== i) : [...open, i]);
  };

  // The pictures load a little before someone can point at them.
  usePage(() => {
    const images = root.current?.querySelectorAll('img');
    ScrollTrigger.create({ trigger: root.current, start: 'top 250%', once: true, onEnter: () => images?.forEach((image) => { image.loading = 'eager'; }) });
  });

  return (
    <section ref={root} className="services" aria-labelledby="services-title">
      <h2 id="services-title" className="t-h5">What we do</h2>
      <ul className="services__list" onTransitionEnd={(e) => { if (e.propertyName === 'grid-template-rows') ScrollTrigger.refresh(); }}>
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
              <div id={`service-${s.id}`} className="services__body" inert={!on}>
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
