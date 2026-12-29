'use client';
// Three ways to work with us on one time line. A sprint ends in week 3, a full brand in week 14, and
// the blue one runs out of the window, because it has no end.
import { useRef, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { Button } from '@/components/Button';
import { Title } from '@/components/Title';
import { ways } from '@/content/services';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

export function Pace() {
  const root = useRef<HTMLElement>(null);
  usePage(() => {
    if (prefersReducedMotion()) return;
    root.current?.querySelectorAll('.way').forEach((way) => gsap.fromTo(way, { '--run': 0 }, { '--run': 1, ease: 'none', scrollTrigger: { trigger: way, start: 'top 98%', end: 'top 64%', scrub: true } }));
  });
  return (
    <section ref={root} className="pace on-surface" aria-labelledby="pace-title">
      <div className="pace__head">
        <Title id="pace-title" className="t-h1">{'Pick\u00a0your pace'}</Title>
        <p className="t-body-l c-muted">Hire us for one focused sprint, the full journey or ongoing support after launch.</p>
      </div>
      <ul className="pace__ways">
        {ways.map(({ id, name, title, text, time, weeks }) => (
          <li key={id} className={`way${weeks ? '' : ' way--on'}`} style={weeks && ({ '--least': weeks[0], '--most': weeks[1] } as CSSProperties)}>
            <div className="way__line" aria-hidden="true"><i>{weeks && <b />}</i></div>
            <h3 className="way__name t-h3">{name}</h3>
            <div className="way__text"><p className="t-h5">{title}</p><p className="t-body c-muted">{text}</p></div>
            <div className="way__end"><p className="t-body-l"><span className="sr-only">Takes </span>{time}</p><Button href={`/contact?pace=${id}`} tone={weeks ? 'light' : 'blue'}>Enquire<span className="sr-only"> about {name}</span></Button></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
