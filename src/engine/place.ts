// A new width makes every part of a page taller or shorter. Whoever reads stays where they were: at the same point of the same part.
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cellSize } from './cells';
import { scrollToY } from './scroll';

const PARTS = '#main > *, .card, .build, .faq__item, .part';
const TOP = 120; // at the top there is nothing to keep
const SETTLED = 320; // milliseconds after the window rests: the cells are measured after 120, and ScrollTrigger after 200

/** Runs for one page. */
export function keepPlace() {
  let width = innerWidth, kept: { el: Element; part: number } | undefined, moving = 0;
  const note = () => {
    if (moving || document.documentElement.classList.contains('is-menu')) return; // it is being measured again, or nobody reads
    kept = undefined;
    if (scrollY < TOP) return;
    const line = cellSize(); // the lower edge of the menu
    for (const el of document.querySelectorAll(PARTS)) { // the last one is the smallest
      const { top, height } = el.getBoundingClientRect();
      if (top <= line && top + height > line) kept = { el, part: (line - top) / height };
    }
  };
  const back = () => {
    if (!moving || !kept?.el.isConnected || /is-(menu|turning|opening)/.test(document.documentElement.className)) return;
    const { top, height } = kept.el.getBoundingClientRect(), way = top + height * kept.part - cellSize();
    if (Math.abs(way) > 1) scrollToY(Math.max(0, scrollY + way), true);
  };
  const resize = () => {
    if (innerWidth === width && !moving) return; // a phone changes its height as its bars come and go
    width = innerWidth;
    clearTimeout(moving);
    moving = window.setTimeout(() => { back(); moving = 0; note(); }, SETTLED);
  };
  addEventListener('resize', resize);
  ScrollTrigger.addEventListener('scrollEnd', note);
  ScrollTrigger.addEventListener('refresh', back);
  return () => {
    clearTimeout(moving);
    removeEventListener('resize', resize);
    ScrollTrigger.removeEventListener('scrollEnd', note);
    ScrollTrigger.removeEventListener('refresh', back);
  };
}
