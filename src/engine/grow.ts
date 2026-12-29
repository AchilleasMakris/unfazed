import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Parts of a page that grow by themselves: an answer that opens, a message in a form, or a text that
 * the browser translates. Everything below moves, so the page is measured again once they are still.
 */
export function watchHeight(parts: HTMLElement[]) {
  const heights = new Map(parts.map((el) => [el, el.offsetHeight]));
  let width = innerWidth, wait = 0;
  const watch = new ResizeObserver(() => {
    const resized = innerWidth !== width; // GSAP looks after a window that changes
    let grew = false;
    width = innerWidth;
    heights.forEach((height, el) => { if (el.offsetHeight !== height) { grew = true; heights.set(el, el.offsetHeight); } });
    if (!grew || resized) return;
    clearTimeout(wait);
    wait = window.setTimeout(() => ScrollTrigger.refresh(true), 150);
  });
  parts.forEach((el) => watch.observe(el));
  return () => { clearTimeout(wait); watch.disconnect(); };
}
