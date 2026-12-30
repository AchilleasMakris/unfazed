'use client';
// The drawing of the opening: the symbol draws itself, light runs through its lanes, and it is brighter
// where the pointer is. On an old computer it stands still.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CORNER, INNER, OUTER } from '@/components/symbol';
import { canHover, follow, isCalm, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

const LANES = [
  { key: 'inner', radius: 21, top: -65, left: -46, shape: INNER },
  { key: 'outer', radius: 44, top: -42, left: -23, shape: OUTER },
] as const;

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
        onUpdate() {
          const { x, y } = pointOnLane(radius, at.p);
          light.setAttribute('cx', x.toFixed(2));
          light.setAttribute('cy', y.toFixed(2));
          group.setAttribute('opacity', isCalm() ? '0' : Math.max(0, Math.min(1, at.p / 0.3, (1 - at.p) / 0.22)).toFixed(3));
          if (isCalm()) this.pause();
        },
      });
    });
    ScrollTrigger.create({ trigger: svg, start: 'top bottom', end: 'bottom top', onToggle: ({ isActive }) => runs.forEach((r) => r.paused(!isActive || isCalm())) });

    if (!canHover()) return;
    const lights = svg.querySelectorAll('#lanes-light, #lanes-shine');
    const lit = svg.querySelectorAll<SVGPathElement>('.lanes__lit');
    const { aim, stop } = follow({ ...REST, on: 0 }, { stiffness: 70, damping: 20, mass: 0.8 }, ({ x, y, on }) => {
      lights.forEach((l) => { l.setAttribute('cx', x.toFixed(2)); l.setAttribute('cy', y.toFixed(2)); });
      lit.forEach((l) => { l.style.opacity = on.toFixed(3); });
    });
    const move = (e: PointerEvent) => {
      const matrix = svg.getScreenCTM();
      if (!matrix || isCalm()) return;
      const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
      aim({ x, y, on: 1 });
    };
    const leave = () => aim({ on: 0 });
    const hero = svg.closest<HTMLElement>('.hero')!;
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerleave', leave);
    return () => { stop(); hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerleave', leave); };
  });

  const mask = { maskUnits: 'userSpaceOnUse', x: -100, y: -104, width: 125, height: 108 } as const;
  const draw = { className: 'lanes__draw', pathLength: 1, fill: 'none', stroke: '#fff' } as const;
  return (
    <div className="lanes" aria-hidden="true">
      <svg ref={ref} viewBox="-96 -100 117 100" preserveAspectRatio="xMaxYMax meet" focusable="false">
        <defs>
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

        <g className="lanes__trail">
          {LANES.map(({ key, top, left }) => (
            <g key={key}><rect x="-150" y={top} width="65" height="16" fill="url(#lanes-left)" /><rect x={left} y="-150" width="16" height="51" fill="url(#lanes-up)" /></g>
          ))}
        </g>
        {LANES.map(({ key, shape }) => (
          <g key={key} mask={`url(#lanes-${key})`}><path d={shape} fill="#f1f2f5" /><path className="lanes__lit" d={shape} fill="url(#lanes-light)" /></g>
        ))}
        <g mask="url(#lanes-corner)"><path d={CORNER} fill="#8aa4ff" /><path className="lanes__lit" d={CORNER} fill="url(#lanes-shine)" /></g>
        {LANES.map(({ key, shape, top, left }) => (
          <g key={key} data-run={key} opacity="0" fill={`url(#run-${key})`}>
            <rect x="-190" y={top} width="104.5" height="16" /><rect x={left} y="-190" width="16" height="90.5" /><path d={shape} />
          </g>
        ))}
      </svg>
    </div>
  );
}
