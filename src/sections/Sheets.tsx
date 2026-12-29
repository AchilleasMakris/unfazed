'use client';
// Large sheets that lie on top of each other. Each one stays when its end is reached, and the next
// one comes in over it behind the bend of the symbol. Without motion they simply follow each other.
import { useRef } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion, scrollToY } from '@/engine';
import { watchHeight } from '@/engine/grow';
import { usePage } from '@/engine/next';

export function Sheets({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const sheets = [...el.children] as HTMLElement[];
    const places = sheets.map((sheet) => ScrollTrigger.create({
      trigger: sheet, start: 'top bottom', end: 'bottom top',
      toggleClass: { targets: sheet.querySelector('.art')!, className: 'is-on' }, // its picture moves only while it can be seen
      onRefreshInit: () => sheet.style.setProperty('--tall', `${sheet.offsetHeight}px`),
    }));
    // A sheet that is covered counts as visible for the browser, so with the keyboard it is uncovered here.
    const focus = (e: FocusEvent) => {
      const target = e.target as HTMLElement, i = sheets.findIndex((sheet) => sheet.contains(target));
      if (i >= 0 && target !== sheets[i] && target.matches(':focus-visible')) scrollToY(places[i].start + Math.max(innerHeight, sheets[i].offsetHeight), true);
    };
    el.addEventListener('focusin', focus);
    const stop = watchHeight(el); // a sheet that grew stays until its new end
    return () => {
      stop?.();
      el.removeEventListener('focusin', focus);
      sheets.forEach((sheet) => sheet.style.removeProperty('--tall'));
    };
  });

  return <div ref={root} className="sheets">{children}</div>;
}
