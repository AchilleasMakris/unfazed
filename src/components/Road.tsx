'use client';
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { canHover, isCalm, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { angleOf, isTurn, STRAIGHT_LANES, TURN_CORNER, TURN_LANES, type Cell } from './tiles';

export type Lay = {
  /** The class says at which sizes this one is shown: is-wide, is-mid, is-tall, is-small (grid.css). */
  on: string;
  cols: number;
  rows: number;
  road: readonly Cell[];
  /** Filled cells around it: row, column, and which blue. */
  fills?: readonly (readonly [number, number, 'deep' | 'raised' | 'blue'])[];
};

/**
 * The path in one part of the page. Its cells turn into place one after another. Where a visitor touches it they turn
 * away, and then calmly find their way back: that is what our name means.
 */
export function Road({ lays, className = '' }: { lays: readonly Lay[]; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const opened = document.documentElement.classList.contains('has-opened');
    const cleanups = [...el.querySelectorAll<SVGSVGElement>('svg')].map((svg) => {
      const tiles = [...svg.querySelectorAll<SVGGElement>('[data-cell]')];
      const at = new Map(tiles.map((tile) => [tile.dataset.cell!, tile]));
      const away = new Set<SVGGElement>();
      const spin = (tile: SVGGElement, delay = 0) => {
        if (away.has(tile)) return;
        away.add(tile);
        gsap.timeline({ delay, onComplete: () => { away.delete(tile); } })
          .to(tile, { rotation: Math.random() < 0.5 ? 90 : -90, duration: 0.35, ease: 'power3.out' })
          .to(tile, { rotation: 0, duration: 1, ease: 'power3.inOut' }, '+=0.35');
      };
      tiles.forEach((tile) => gsap.set(tile, { transformOrigin: '50% 50%' }));

      const inView = svg.getBoundingClientRect();
      const there = opened && inView.top < innerHeight; // it came up with its page
      if (!there) {
        gsap.set(tiles, { opacity: 0, rotation: -90 });
        const come = gsap.to(tiles, { opacity: 1, rotation: 0, duration: 0.7, stagger: 0.035, ease: 'power3.out', paused: true });
        ScrollTrigger.create({ trigger: svg, start: 'top 80%', once: true, onEnter: () => come.play() });
      }
      svg.classList.add('is-laid');

      const host = el.parentElement!;
      const cellAt = (e: PointerEvent) => {
        const box = svg.getBoundingClientRect();
        if (!box.width) return;
        const size = box.width / svg.viewBox.baseVal.width * 100;
        return [Math.floor((e.clientY - box.top) / size), Math.floor((e.clientX - box.left) / size)] as const;
      };
      let last = '';
      const move = (e: PointerEvent) => {
        if (isCalm()) return;
        const cell = cellAt(e)?.join();
        if (!cell || cell === last) return;
        last = cell;
        const tile = at.get(cell);
        if (tile) spin(tile);
      };
      const press = (e: PointerEvent) => {
        const cell = cellAt(e);
        if (!cell || !at.has(cell.join())) return;
        for (const tile of tiles) {
          const [row, col] = tile.dataset.cell!.split(',').map(Number);
          spin(tile, Math.hypot(row - cell[0], col - cell[1]) * 0.05);
        }
      };
      if (canHover()) host.addEventListener('pointermove', move, { passive: true });
      host.addEventListener('click', press as EventListener);
      return () => { host.removeEventListener('pointermove', move); host.removeEventListener('click', press as EventListener); };
    });
    return () => cleanups.forEach((clean) => clean());
  });

  return (
    <div ref={root} className={`road ${className}`} aria-hidden="true">
      {lays.map(({ on, cols, rows, road, fills = [] }) => (
        <svg key={on} className={on} viewBox={`0 0 ${cols * 100} ${rows * 100}`} style={{ '--c': cols, '--r': rows } as React.CSSProperties} focusable="false">
          {fills.map(([row, col, tone]) => <rect key={`${row},${col}`} className={`road__${tone}`} x={col * 100} y={row * 100} width="100" height="100" />)}
          {road.map((cell) => (
            <g key={`${cell.row},${cell.col}`} transform={`translate(${cell.col * 100} ${cell.row * 100})`}>
              <g data-cell={`${cell.row},${cell.col}`}>
                <rect width="100" height="100" fill="none" />
                <g transform={`rotate(${angleOf(cell)} 50 50)`}>
                  {isTurn(cell) && <path className="road__corner" d={TURN_CORNER} />}
                  <path className="road__lanes" d={isTurn(cell) ? TURN_LANES : STRAIGHT_LANES} />
                </g>
              </g>
            </g>
          ))}
        </svg>
      ))}
    </div>
  );
}
