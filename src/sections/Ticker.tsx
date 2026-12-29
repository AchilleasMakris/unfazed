'use client';
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { canHover, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

const SPEED = 50; // pixels a second

/** Client names moving slowly from right to left. They nearly stop under the pointer. */
export function Ticker({ names }: { names: readonly string[] }) {
  const root = useRef<HTMLDivElement>(null);
  // The list is repeated until it is wider than any window, plus one round to move through.
  const rounds = Math.max(3, Math.ceil(20 / Math.max(1, names.length)));

  usePage(() => {
    const track = root.current?.firstElementChild as HTMLElement | null;
    if (!root.current || !track || prefersReducedMotion()) return;
    const run = gsap.fromTo(track, { xPercent: 0 }, { xPercent: -100 / rounds, duration: track.scrollWidth / rounds / SPEED, ease: 'none', repeat: -1, paused: true });
    ScrollTrigger.create({ trigger: root.current, start: 'top bottom', end: 'bottom top', onToggle: ({ isActive }) => run.paused(!isActive) });
    if (!canHover()) return;
    const pace = (v: number) => () => gsap.to(run, { timeScale: v, duration: 0.6, ease: 'soft', overwrite: true });
    const slow = pace(0.004), full = pace(1), el = root.current;
    el.addEventListener('pointerenter', slow);
    el.addEventListener('pointerleave', full);
    return () => { el.removeEventListener('pointerenter', slow); el.removeEventListener('pointerleave', full); };
  });

  return (
    <div ref={root} className="ticker">
      <div className="ticker__track">
        {Array.from({ length: rounds }, (_, i) => <ul key={i} className="ticker__list t-h4" aria-hidden={i > 0 || undefined}>{names.map((n) => <li key={n}>{n}</li>)}</ul>)}
      </div>
    </div>
  );
}
