'use client';
// Three ways to work with us, as the three lanes of the symbol on one time line. A sprint ends in
// week 3, a full brand in week 14, and the blue lane turns the corner and has no end. On smaller
// windows the lanes run down beside the words.
import { useRef, type CSSProperties } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Button } from '@/components/Button';
import { Title } from '@/components/Title';
import { ways } from '@/content/services';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

const clamp = (v: number) => Math.max(0, Math.min(1, v));

export function Pace() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const items = [...el.querySelectorAll<HTMLElement>('.way')];
    items.forEach((way) => {
      const draw = ({ progress }: ScrollTrigger) => {
        way.style.setProperty('--run', clamp(progress * 1.7).toFixed(4));
        way.style.setProperty('--turn', clamp((progress - 0.5) * 2).toFixed(4)); // only the blue lane has a corner
      };
      const [start, end] = way.matches('.way--on') ? ['top 100%', 'top 74%'] : ['top 88%', 'top 46%']; // the corner is ready while the title is still there
      ScrollTrigger.create({ trigger: way, start, end, onUpdate: draw, onRefresh: draw });
    });
    // The others step back when someone points at one, not when one passes under the pointer.
    const list = el.querySelector('.pace__ways')!;
    const point = (e: Event) => { if ((e as PointerEvent).pointerType === 'mouse' && !ScrollTrigger.isScrolling()) list.classList.add('is-pointed'); };
    const leave = () => list.classList.remove('is-pointed');
    list.addEventListener('pointermove', point);
    list.addEventListener('pointerleave', leave);
    ScrollTrigger.addEventListener('scrollStart', leave);
    return () => {
      list.removeEventListener('pointermove', point);
      list.removeEventListener('pointerleave', leave);
      ScrollTrigger.removeEventListener('scrollStart', leave);
      leave();
      items.forEach((way) => { way.style.removeProperty('--run'); way.style.removeProperty('--turn'); });
    };
  });

  return (
    <section ref={root} className="pace" aria-labelledby="pace-title">
      <div className="pace__head">
        <Title id="pace-title" className="t-h1">{'Pick\u00a0your pace'}</Title>
        <p className="t-body-l c-muted">Hire us for one focused sprint, the full journey or ongoing support after launch.</p>
      </div>
      <ul className="pace__ways">
        {ways.map(({ id, name, title, text, time, weeks }) => (
          <li key={id} className={`way${weeks ? '' : ' way--on'}`} style={weeks && ({ '--least': weeks[0], '--most': weeks[1] } as CSSProperties)}>
            <span className="way__lane" aria-hidden="true">{weeks && <i />}</span>
            {!weeks && <span className="way__night" aria-hidden="true" />}
            {weeks && <span className="way__weeks t-label c-muted" aria-hidden="true">{weeks.filter((week) => week > 2).map((week) => <span key={week} style={{ '--at': week } as CSSProperties}>Week {week}</span>)}</span>}
            <span className="way__rails" aria-hidden="true"><i /><i /><i /></span>
            <p className="way__name t-h5">{name}</p>
            <div className="way__text"><h3 className="t-h5">{title}</h3><p className="t-body">{text}</p></div>
            <div className="way__bar"><p className="t-body-l">{time}</p><Button href={`/contact?pace=${id}`} tone={weeks ? 'light' : 'dark'}>Enquire<span className="sr-only"> about {name}</span></Button></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
