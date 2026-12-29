'use client';
// The hero graphic: the symbol draws itself, light runs through the lanes and follows the pointer.
// A copy of the Unfazed_Lanes component in Framer.
import { useRef } from 'react';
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

export function Lanes() {
  const ref = useRef<SVGSVGElement>(null);

  usePage(() => {
    const svg = ref.current;
    if (!svg || prefersReducedMotion()) return;

    const runs = LANES.map(({ key, radius }, i) => {
      const group = svg.querySelector(`[data-run="${key}"]`)!;
      const light = svg.querySelector(`#run-${key}`)!;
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
    const lights = svg.querySelectorAll('#lanes-light, #lanes-shine');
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

  const mask = { maskUnits: 'userSpaceOnUse', x: -100, y: -104, width: 125, height: 108 } as const;
  const draw = { className: 'lanes__draw', pathLength: 1, fill: 'none', stroke: '#fff' } as const;
  return (
    <div className="lanes" aria-hidden="true">
      <svg ref={ref} viewBox="-96 -100 117 100" preserveAspectRatio="xMaxYMax meet" focusable="false">
        <defs>
          <radialGradient id="lanes-glow"><stop offset="0" stopColor="rgb(52 82 199 / 0.42)" /><stop offset="1" stopColor="rgb(52 82 199 / 0)" /></radialGradient>
          <radialGradient id="lanes-light" gradientUnits="userSpaceOnUse" cx={REST.x} cy={REST.y} r="40"><stop offset="0" stopColor="#3452c7" /><stop offset="1" stopColor="#3452c7" stopOpacity="0" /></radialGradient>
          <radialGradient id="lanes-shine" gradientUnits="userSpaceOnUse" cx={REST.x} cy={REST.y} r="52"><stop offset="0" stopColor="#f1f2f5" stopOpacity="0.9" /><stop offset="1" stopColor="#f1f2f5" stopOpacity="0" /></radialGradient>
          <linearGradient id="lanes-left" gradientUnits="userSpaceOnUse" x1="-86" x2="-150" y1="0" y2="0"><stop offset="0" stopColor="#8aa4ff" stopOpacity="0.2" /><stop offset="1" stopColor="#8aa4ff" stopOpacity="0" /></linearGradient>
          <linearGradient id="lanes-up" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-100" y2="-150"><stop offset="0" stopColor="#8aa4ff" stopOpacity="0.2" /><stop offset="1" stopColor="#8aa4ff" stopOpacity="0" /></linearGradient>
          {LANES.map(({ key, radius }, i) => (
            <mask key={key} id={`lanes-${key}`} {...mask}><path {...draw} d={line(radius, -90, -104)} strokeWidth="20" style={{ animationDelay: `${0.1 + i * 0.12}s` }} /></mask>
          ))}
          <mask id="lanes-corner" {...mask}><path {...draw} d={line(85, -100, -106)} strokeWidth="60" style={{ animationDelay: '0.34s' }} /></mask>
          {LANES.map(({ key, radius }) => (
            <radialGradient key={key} id={`run-${key}`} gradientUnits="userSpaceOnUse" cx={-59 - RUN_IN} cy={-78 + radius} r="30">
              <stop offset="0" stopColor="#8aa4ff" stopOpacity="0.95" /><stop offset="0.45" stopColor="#8aa4ff" stopOpacity="0.5" /><stop offset="1" stopColor="#8aa4ff" stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>

        <circle cx="-6" cy="-22" r="120" fill="url(#lanes-glow)" />
        <g className="lanes__trail">
          {LANES.map(({ key, top, left }) => (
            <g key={key}><rect x="-150" y={top} width="65" height="16" fill="url(#lanes-left)" /><rect x={left} y="-150" width="16" height="51" fill="url(#lanes-up)" /></g>
          ))}
        </g>
        {LANES.map(({ key, shape }) => (
          <g key={key} mask={`url(#lanes-${key})`}><path d={shape} fill="#f1f2f5" /><path className="lanes__lit" d={shape} fill="url(#lanes-light)" opacity="0" /></g>
        ))}
        <g mask="url(#lanes-corner)"><path d={CORNER} fill="#8aa4ff" /><path className="lanes__lit" d={CORNER} fill="url(#lanes-shine)" opacity="0" /></g>
        {LANES.map(({ key, shape, top, left }) => (
          <g key={key} data-run={key} opacity="0" fill={`url(#run-${key})`}>
            <rect x="-190" y={top} width="104.5" height="16" /><rect x={left} y="-190" width="16" height="90.5" /><path d={shape} />
          </g>
        ))}
      </svg>
    </div>
  );
}
