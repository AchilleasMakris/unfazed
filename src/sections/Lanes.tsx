'use client';
// The symbol, very large: it draws itself, light runs through the lanes and follows the pointer.
import { useId, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { canHover, follower, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

const LANES = [
  { key: 'inner', radius: 21, top: -65, left: -46, shape: 'M-84.4-65H-59c7.18 0 13-5.82 13-13v-20.4c0-.93.67-1.6 1.6-1.6h12.8c.93 0 1.6.67 1.6 1.6V-78c0 16.02-12.98 29-29 29h-25.4c-.93 0-1.6-.67-1.6-1.6v-12.8c0-.93.67-1.6 1.6-1.6' },
  { key: 'outer', radius: 44, top: -42, left: -23, shape: 'M-84.4-42H-59c19.88 0 36-16.12 36-36v-20.4c0-.93.67-1.6 1.6-1.6h12.8c.93 0 1.6.67 1.6 1.6V-78c0 28.72-23.28 52-52 52h-25.4c-.93 0-1.6-.67-1.6-1.6v-12.8c0-.93.67-1.6 1.6-1.6' },
] as const;
const CORNER = 'M-93.6-19H-59c32.58 0 59-26.42 59-59v-19.6c0-1.39 1.01-2.4 2.4-2.4h16.2c1.39 0 2.4 1.01 2.4 2.4v95.2C21-1.01 19.99 0 18.6 0H-93.6C-94.99 0-96-1.01-96-2.4v-14.2c0-1.39 1.01-2.4 2.4-2.4';

// Centre lines: a level run, a quarter turn around (-59, -78), then straight up.
const line = (radius: number, startX: number, endY: number) => `M${startX} ${-78 + radius}H-59A${radius} ${radius} 0 0 0 ${-59 + radius} -78V${endY}`;

const REST = { x: -14, y: -52 };
const RUN_IN = 101, RUN_OUT = 82; // how far off the lane the light starts and ends
const EVERY = 7, TRAVEL = EVERY * 0.55;

function pointOnLane(radius: number, progress: number) {
  const arc = (Math.PI / 2) * radius;
  const distance = progress * (RUN_IN + arc + RUN_OUT);
  if (distance <= RUN_IN) return { x: -59 - RUN_IN + distance, y: -78 + radius };
  if (distance <= RUN_IN + arc) {
    const angle = (distance - RUN_IN) / radius;
    return { x: -59 + radius * Math.sin(angle), y: -78 + radius * Math.cos(angle) };
  }
  return { x: -59 + radius, y: -78 - (distance - RUN_IN - arc) };
}

/** Whole and bright on the homepage. `cropped`: dark lanes and a blue corner that run off the top and the right edge. */
export function Lanes({ cropped = false }: { cropped?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const id = useId();

  usePage(() => {
    const svg = ref.current;
    if (!svg || prefersReducedMotion()) return;

    const runs = LANES.map(({ key, radius }, i) => {
      const group = svg.querySelector(`[data-run="${key}"]`)!;
      const light = group.querySelector('radialGradient')!;
      const at = { p: 0 };
      return gsap.to(at, {
        p: 1, duration: TRAVEL, delay: 1.4 + i * 0.4, repeat: -1, repeatDelay: EVERY - TRAVEL, ease: 'run',
        onUpdate: () => {
          const { x, y } = pointOnLane(radius, at.p);
          light.setAttribute('cx', x.toFixed(2));
          light.setAttribute('cy', y.toFixed(2));
          group.setAttribute('opacity', Math.max(0, Math.min(1, at.p / 0.3, (1 - at.p) / 0.22)).toFixed(3));
        },
      });
    });
    ScrollTrigger.create({ trigger: svg, start: 'top bottom', end: 'bottom top', onToggle: ({ isActive }) => runs.forEach((r) => r.paused(!isActive)) });

    if (!canHover()) return;
    const lights = svg.querySelectorAll('[data-light]');
    const lit = svg.querySelectorAll<SVGPathElement>('.lanes__lit');
    const x = follower(REST.x, { stiffness: 70, damping: 20, mass: 0.8 });
    const y = follower(REST.y, { stiffness: 70, damping: 20, mass: 0.8 });
    const on = follower(0, { stiffness: 60, damping: 20 });
    const target = { ...REST, on: 0 };
    let moving = false;
    const tick = (_: number, ms: number) => {
      const dt = ms / 1000;
      x.step(target.x, dt); y.step(target.y, dt); on.step(target.on, dt);
      lights.forEach((l) => { l.setAttribute('cx', x.value.toFixed(2)); l.setAttribute('cy', y.value.toFixed(2)); });
      lit.forEach((l) => { l.style.opacity = on.value.toFixed(3); });
      if (x.resting && y.resting && on.resting) { gsap.ticker.remove(tick); moving = false; }
    };
    const wake = () => { if (!moving) { moving = true; gsap.ticker.add(tick); } };
    const move = (e: PointerEvent) => {
      const matrix = svg.getScreenCTM();
      if (!matrix || svg.getBoundingClientRect().bottom < 0) return;
      const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
      Object.assign(target, { x: point.x, y: point.y, on: 1 });
      wake();
    };
    const leave = () => { target.on = 0; wake(); };
    addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      gsap.ticker.remove(tick);
      removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  });

  const box = { maskUnits: 'userSpaceOnUse', x: -100, y: -104, width: 125, height: 108 } as const;
  const draw = { className: 'lanes__draw', pathLength: 1, fill: 'none', stroke: '#fff' } as const;
  const light = { 'data-light': true, gradientUnits: 'userSpaceOnUse', cx: REST.x, cy: REST.y } as const;
  const at = (name: string) => `url(#${id}${name})`;
  return (
    <div className={`lanes${cropped ? ' lanes--cropped' : ''}`} aria-hidden="true">
      <svg ref={ref} viewBox={cropped ? '-96 -83.4 99 83.4' : '-96 -100 117 100'} preserveAspectRatio={cropped ? 'xMaxYMin meet' : 'xMaxYMax meet'} focusable="false">
        <defs>
          <radialGradient id={`${id}light`} {...light} r="40"><stop offset="0" stopColor="#3452c7" /><stop offset="1" stopColor="#3452c7" stopOpacity="0" /></radialGradient>
          <radialGradient id={`${id}shine`} {...light} r="52"><stop offset="0" stopColor="#f1f2f5" stopOpacity="0.9" /><stop offset="1" stopColor="#f1f2f5" stopOpacity="0" /></radialGradient>
          <linearGradient id={`${id}left`} gradientUnits="userSpaceOnUse" x1="-86" x2="-150" y1="0" y2="0"><stop offset="0" stopColor="#8aa4ff" stopOpacity="0.2" /><stop offset="1" stopColor="#8aa4ff" stopOpacity="0" /></linearGradient>
          <linearGradient id={`${id}up`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-100" y2="-150"><stop offset="0" stopColor="#8aa4ff" stopOpacity="0.2" /><stop offset="1" stopColor="#8aa4ff" stopOpacity="0" /></linearGradient>
          {LANES.map(({ key, radius }, i) => (
            <mask key={key} id={`${id}${key}`} {...box}><path {...draw} d={line(radius, -90, -104)} strokeWidth="20" style={{ animationDelay: `${0.1 + i * 0.12}s` }} /></mask>
          ))}
          <mask id={`${id}corner`} {...box}><path {...draw} d={line(85, -100, -106)} strokeWidth="60" style={{ animationDelay: '0.34s' }} /></mask>
        </defs>

        {!cropped && (
          <g className="lanes__trail">
            {LANES.map(({ key, top, left }) => (
              <g key={key}><rect x="-150" y={top} width="65" height="16" fill={at('left')} /><rect x={left} y="-150" width="16" height="51" fill={at('up')} /></g>
            ))}
          </g>
        )}
        {LANES.map(({ key, shape }) => (
          <g key={key} mask={at(key)}><path d={shape} fill="var(--lane)" /><path className="lanes__lit" d={shape} fill={at('light')} opacity="0" /></g>
        ))}
        <g mask={at('corner')}><path d={CORNER} fill="var(--turn)" /><path className="lanes__lit" d={CORNER} fill={at('shine')} opacity="0" /></g>
        {LANES.map(({ key, radius, shape, top, left }) => (
          <g key={key} data-run={key} opacity="0" fill={at(`run-${key}`)}>
            <radialGradient id={`${id}run-${key}`} gradientUnits="userSpaceOnUse" cx={-59 - RUN_IN} cy={-78 + radius} r="30">
              <stop offset="0" stopColor="#8aa4ff" stopOpacity="0.95" /><stop offset="0.45" stopColor="#8aa4ff" stopOpacity="0.5" /><stop offset="1" stopColor="#8aa4ff" stopOpacity="0" />
            </radialGradient>
            {!cropped && <><rect x="-190" y={top} width="104.5" height="16" /><rect x={left} y="-190" width="16" height="90.5" /></>}
            <path d={shape} />
          </g>
        ))}
      </svg>
    </div>
  );
}
