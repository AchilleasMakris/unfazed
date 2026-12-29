'use client';
// How the studio works. While the page scrolls, the symbol is drawn on paper, one part for each stage.
import { useRef, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { CORNER, INNER, OUTER } from '@/components/symbol';
import { steps } from '@/content/services';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

const X = -59, Y = -78; // the point that every curve of the symbol turns around
const LANES = [21, 44];
const RADII = [13, 29, 36, 52, 59];
const EDGES = [13, 29, 36, 52, 59, 78];

const middle = (radius: number) => `M-88 ${Y + radius}H${X}A${radius} ${radius} 0 0 0 ${X + radius} ${Y}V-104`;

export function Method() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const items = [...el.querySelectorAll<HTMLElement>('.method__step')];
    const bars = el.querySelectorAll('.method__rail i');
    const show = (at: number) => items.forEach((item, i) => {
      item.classList.toggle('is-on', i === at);
      item.classList.toggle('is-past', i < at);
    });
    show(0);

    // One second for each stage.
    const draw = { strokeDashoffset: 0 };
    const hidden = { strokeDashoffset: 1.05 }; // a little past the start, or a dot stays visible
    gsap.timeline({
      defaults: { ease: 'none', autoRound: false }, // whole pixels would make a line jump from nothing to finished
      scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: ({ progress }) => show(Math.min(items.length - 1, Math.floor(progress * items.length))) },
    })
      .fromTo('.method__field circle', { attr: { r: 14 } }, { attr: { r: 130 }, duration: 0.75 }, 0)
      .fromTo('.method__point', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.25, ease: 'back.out(2)' }, 0.65)
      .fromTo('.method__guides > *', hidden, { ...draw, duration: 0.55, stagger: { amount: 0.4 } }, 1)
      .fromTo('.method__outline', hidden, { ...draw, duration: 0.8, stagger: 0.08 }, 2)
      .fromTo('.method__brush', hidden, { ...draw, duration: 0.7, stagger: 0.12 }, 3)
      .to(['.method__dots', '.method__guides', '.method__point', '.method__outline'], { opacity: 0, duration: 0.4 }, 4)
      .fromTo('.method__light', { strokeDashoffset: 0.42 }, { strokeDashoffset: -1.02, duration: 0.85, stagger: 0.1 }, 4.05)
      .to('.method__symbol', { scale: 1.12, svgOrigin: `${X + 21} ${Y + 28}`, duration: 1, ease: 'power1.inOut' }, 4)
      .fromTo(bars, { scaleX: 0 }, { scaleX: 1, duration: 1, stagger: 1 }, 0);
    return () => items.forEach((item) => item.classList.remove('is-on', 'is-past'));
  });

  return (
    <section ref={root} className="method on-light" data-bend aria-labelledby="method-title">
      <div className="method__stage">
        <div className="method__head">
          <h2 id="method-title" className="t-h4">Studio method</h2>
          <p className="t-body c-muted">Five clear stages, one small team. You always know what happens next and why.</p>
        </div>

        <svg className="method__drawing" viewBox="-112 -118 144 128" aria-hidden="true" focusable="false">
          <defs>
            <pattern id="method-dots" patternUnits="userSpaceOnUse" x={X - 6} y={Y - 6} width="12" height="12"><circle className="method__dot" cx="6" cy="6" r="0.6" /></pattern>
            <clipPath id="method-field" className="method__field"><circle cx={X} cy={Y} r="130" /></clipPath>
            {LANES.map((radius) => <mask key={radius} id={`method-${radius}`} maskUnits="userSpaceOnUse" x="-100" y="-104" width="125" height="108"><path className="method__brush" pathLength={1} d={middle(radius)} strokeWidth="20" /></mask>)}
            <mask id="method-corner" maskUnits="userSpaceOnUse" x="-100" y="-104" width="125" height="108"><path className="method__brush" pathLength={1} d={`M-100 ${Y + 85}H${X}A85 85 0 0 0 ${X + 85} ${Y}V-106`} strokeWidth="60" /></mask>
          </defs>
          <g clipPath="url(#method-field)"><rect className="method__dots" x="-113" y="-120" width="150" height="132" /></g>
          <g className="method__guides">
            {RADII.map((r) => <circle key={r} pathLength={1} cx={X} cy={Y} r={r} />)}
            {EDGES.map((e) => <path key={`h${e}`} pathLength={1} d={`M-110 ${Y + e}H30`} />)}
            {EDGES.map((e) => <path key={`v${e}`} pathLength={1} d={`M${X + e + (e === 78 ? 2 : 0)} 8V-116`} />)}
          </g>
          <g className="method__symbol">
            <path d={INNER} fill="var(--ink)" mask="url(#method-21)" />
            <path d={OUTER} fill="var(--ink)" mask="url(#method-44)" />
            <path d={CORNER} fill="var(--blue)" mask="url(#method-corner)" />
            {LANES.map((radius) => <path key={radius} className="method__light" pathLength={1} d={middle(radius)} mask={`url(#method-${radius})`} />)}
            {[INNER, OUTER, CORNER].map((d) => <path key={d} className="method__outline" pathLength={1} d={d} />)}
          </g>
          <circle className="method__point" cx={X} cy={Y} r="2.6" />
        </svg>

        <ol className="method__steps">
          {steps.map(({ name, text, time }, i) => (
            <li key={name} className="method__step">
              <p className="t-h4 method__number" aria-hidden="true">{i + 1}</p>
              <h3 className="t-h2">{name}</h3>
              <p className="t-body-l">{text}</p>
              <p className="t-label c-muted">{time}</p>
            </li>
          ))}
        </ol>

        <div className="method__rail t-label" aria-hidden="true">
          {steps.map(({ name }, i) => <span key={name} style={{ '--i': i } as CSSProperties}><i /><b>{name}</b></span>)}
        </div>
      </div>
    </section>
  );
}
