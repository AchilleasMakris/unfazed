import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * A part of the page that can grow by itself: an answer that opens, or a text that the browser
 * translates. Everything below it moves, so the scenes are measured again once it is still.
 */
export function watchHeight(el: HTMLElement | null) {
  if (!el) return;
  let height = el.offsetHeight, width = innerWidth, wait = 0;
  const watch = new ResizeObserver(() => {
    const same = el.offsetHeight === height, resized = innerWidth !== width; // GSAP looks after a window that changes
    height = el.offsetHeight;
    width = innerWidth;
    if (same || resized) return;
    clearTimeout(wait);
    wait = window.setTimeout(() => ScrollTrigger.refresh(true), 150);
  });
  watch.observe(el);
  return () => { clearTimeout(wait); watch.disconnect(); };
}
