'use client';
import { useRef } from 'react';
import { gsap } from 'gsap';
import { canHover, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

const LIFT = 16; // how far a letter jumps, in percent of its height
const REACH = 1.5; // how many letters around the pointer join in

/** The name from edge to edge. The letters come up one by one and jump under the pointer. */
export function Name({ text }: { text: string }) {
  const root = useRef<HTMLParagraphElement>(null);

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const letters = [...el.children] as HTMLElement[];
    const back = document.documentElement.classList.contains('is-back'); // it is there already
    if (!back && !document.querySelector('.finale')) gsap.from(letters, { yPercent: 110, duration: 1.3, stagger: 0.06, ease: 'spring', scrollTrigger: { trigger: el, start: 'top 96%', once: true } });

    if (!canHover()) return;
    const glyphs = letters.map((l) => l.firstElementChild as HTMLElement);
    const lift = glyphs.map((g) => gsap.quickTo(g, 'yPercent', { duration: 0.7, ease: 'soft' }));
    const move = (e: PointerEvent) => {
      const { left, width } = el.getBoundingClientRect();
      letters.forEach((l, i) => {
        const away = Math.abs(e.clientX - left - l.offsetLeft - l.offsetWidth / 2) / (width / letters.length);
        lift[i](-LIFT * Math.max(0, 1 - away / REACH));
      });
    };
    const leave = () => lift.forEach((to) => to(0));
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  });

  return <div className="name" aria-hidden="true"><p ref={root}>{[...text].map((l, i) => <span key={i}><span>{l}</span></span>)}</p></div>;
}
