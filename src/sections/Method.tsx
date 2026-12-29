'use client';
// How the studio works, on one screen: five stages, and the symbol drawn on paper in five steps. The
// drawing follows the scroll. On a wide window it is ready when the paper fills the window, and
// pointing at a stage goes back to it. On a phone it stays at the top while the stages pass below it.
import { useRef, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CORNER, INNER, OUTER } from '@/components/symbol';
import { Title } from '@/components/Title';
import { steps } from '@/content/services';
import { isCalm, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

const X = -59, Y = -78; // the point that every curve of the symbol turns around
const LANES = [21, 44];
const RADII = [13, 29, 36, 52, 59];
const EDGES = [13, 29, 36, 52, 59, 78];
const DRAWN = 4; // the second at which the symbol is ready

const middle = (radius: number) => `M-88 ${Y + radius}H${X}A${radius} ${radius} 0 0 0 ${X + radius} ${Y}V-104`;

/** The drawing as a timeline: one second for each stage. */
function drawing() {
  const whole = { strokeDashoffset: 0 };
  const hidden = { strokeDashoffset: 1.05, autoRound: false }; // GSAP rounds to whole pixels otherwise, and a piece of the line would show
  return gsap.timeline({ defaults: { ease: 'none', autoRound: false } })
    .fromTo('.method__field circle', { attr: { r: 14 } }, { attr: { r: 130 }, duration: 0.75 }, 0)
    .fromTo('.method__point', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.25, ease: 'back.out(2)' }, 0.65)
    .fromTo('.method__guides > *', hidden, { ...whole, duration: 0.55, stagger: { amount: 0.4 } }, 1)
    .fromTo('.method__outline', hidden, { ...whole, duration: 0.8, stagger: 0.08 }, 2)
    .fromTo('.method__brush', hidden, { ...whole, duration: 0.7, stagger: 0.12 }, 3)
    .to(['.method__dots', '.method__guides', '.method__point', '.method__outline'], { opacity: 0, duration: 0.4 }, 4)
    .fromTo('.method__light', { strokeDashoffset: 0.42, autoRound: false }, { strokeDashoffset: -1.02, duration: 0.85, stagger: 0.1 }, 4.05);
}
const bars = () => gsap.timeline().fromTo('.method__bar', { scaleX: 0 }, { scaleX: 1, duration: 1, stagger: 1, ease: 'none' });

/** The drawing follows the scroll until the symbol is ready. Then the light runs through it, once, by itself. */
function follow(all: gsap.core.Timeline, place: ScrollTrigger.Vars, ready?: () => void) {
  ScrollTrigger.create({
    ...place, scrub: true, animation: gsap.to(all, { time: DRAWN, ease: 'none' }),
    onLeave: (self) => {
      self.kill(false, true);
      gsap.killTweensOf(all);
      all.tweenTo(all.duration(), { duration: 1, ease: 'none', overwrite: true, onComplete: ready });
    },
  });
}

export function Method() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion() || isCalm()) return;
    const items = [...el.querySelectorAll<HTMLElement>('.method__step')];
    const media = gsap.matchMedia();

    media.add('(min-width: 1200px) and (min-aspect-ratio: 1/1)', () => {
      const all = drawing().add(bars(), 0).pause();
      let ready = false, shown = -1; // the stage that someone points at
      const go = (to: number, duration: number) => { gsap.killTweensOf(all); all.tweenTo(to, { duration, ease: 'power2.out', overwrite: true }); };
      follow(all, { trigger: el, start: 'top 78%', end: 'top top' }, () => { ready = true; });
      const point = (e: PointerEvent) => {
        const i = items.indexOf(e.currentTarget as HTMLElement);
        if (!ready || i === shown || e.pointerType !== 'mouse' || ScrollTrigger.isScrolling()) return; // a stage that only passes under the pointer does nothing
        shown = i;
        go(i + 0.96, 0.7);
      };
      const leave = () => { if (shown >= 0) go(all.duration(), 0.9); shown = -1; };
      items.forEach((item) => { item.addEventListener('pointermove', point); item.addEventListener('pointerleave', leave); });
      return () => items.forEach((item) => { item.removeEventListener('pointermove', point); item.removeEventListener('pointerleave', leave); });
    });

    // On a smaller window the stages stand below each other, and their lines fill while they are read.
    media.add('(max-width: 1199.98px), (max-aspect-ratio: 1/1)', () => {
      ScrollTrigger.create({ animation: bars(), trigger: '.method__steps', start: 'top 80%', end: 'bottom 88%', scrub: true });
    });

    media.add('(max-width: 1199.98px) and (min-height: 520.02px), (max-aspect-ratio: 1/1)', () => {
      follow(drawing().pause(), { trigger: '.method__figure', start: 'top 85%', endTrigger: items[DRAWN - 1] ?? el, end: 'bottom 88%' });
    });
    // On a phone on its side there is no room for both, so the drawing is ready when it is in the middle.
    media.add('(max-width: 1199.98px) and (max-height: 520px) and (min-aspect-ratio: 1/1)', () => {
      follow(drawing().pause(), { trigger: '.method__figure', start: 'top 90%', end: 'center center' });
    });
  });

  return (
    <section ref={root} className="method on-light" data-bend aria-labelledby="method-title" style={{ '--stages': steps.length } as CSSProperties}>
      <div className="method__head">
        <Title id="method-title" className="t-h1">Studio method</Title>
        <p className="t-body-l c-muted">Five clear stages, one small team. You always know what happens next and why.</p>
      </div>

      <div className="method__figure">
        <svg className="method__drawing" viewBox="-112 -104 144 108" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <defs>
            <pattern id="method-dots" patternUnits="userSpaceOnUse" x={X - 6} y={Y - 6} width="12" height="12"><circle className="method__dot" cx="6" cy="6" r="0.6" /></pattern>
            <clipPath id="method-field" className="method__field"><circle cx={X} cy={Y} r="130" /></clipPath>
            <clipPath id="method-lanes"><path d={INNER} /><path d={OUTER} /></clipPath>
            {LANES.map((radius) => <mask key={radius} id={`method-${radius}`} maskUnits="userSpaceOnUse" x="-100" y="-104" width="125" height="108"><path className="method__brush" pathLength={1} d={middle(radius)} strokeWidth="20" /></mask>)}
            <mask id="method-corner" maskUnits="userSpaceOnUse" x="-100" y="-104" width="125" height="108"><path className="method__brush" pathLength={1} d={`M-100 ${Y + 85}H${X}A85 85 0 0 0 ${X + 85} ${Y}V-106`} strokeWidth="60" /></mask>
          </defs>
          <g clipPath="url(#method-field)"><rect className="method__dots" x="-113" y="-106" width="150" height="112" /></g>
          <g className="method__guides">
            {RADII.map((r) => <circle key={r} pathLength={1} cx={X} cy={Y} r={r} />)}
            {EDGES.map((e) => <path key={`h${e}`} pathLength={1} d={`M-110 ${Y + e}H30`} />)}
            {EDGES.map((e) => <path key={`v${e}`} pathLength={1} d={`M${X + e + (e === 78 ? 2 : 0)} 4V-104`} />)}
          </g>
          <g className="method__symbol">
            <path d={INNER} mask="url(#method-21)" />
            <path d={OUTER} mask="url(#method-44)" />
            <path d={CORNER} mask="url(#method-corner)" />
            <g clipPath="url(#method-lanes)">{LANES.map((radius) => <path key={radius} className="method__light" pathLength={1} d={middle(radius)} />)}</g>
            {[INNER, OUTER, CORNER].map((d) => <path key={d} className="method__outline" pathLength={1} d={d} />)}
          </g>
          <circle className="method__point" cx={X} cy={Y} r="2.6" />
        </svg>
      </div>

      <ol className="method__steps">
        {steps.map(({ name, text, time }) => (
          <li key={name} className="method__step">
            <i className="method__bar" />
            <h3 className="t-h5">{name}</h3>
            <p className="t-body">{text}</p>
            <p className="t-label c-muted">{time}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
