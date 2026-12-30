// The browser scrolls by itself, at the pace that every visitor knows from their own computer. This
// only brings a page to a place: its top, a section of it, or where it was.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger);

const GLIDE = 1200; // milliseconds, longer than any browser takes for one
let glided = -GLIDE;

/** To a place on the page that is open. `now` jumps. */
export function scrollToY(y: number, now = false) {
  const jump = now || prefersReducedMotion();
  if (!jump) glided = performance.now();
  scrollTo({ top: y, behavior: jump ? 'auto' : 'smooth' });
}

/** Stops a glide that is under way, or it carries on into the page that comes back. */
export function endGlide() {
  if (performance.now() - glided < GLIDE) scrollTo(0, scrollY);
  glided = -GLIDE;
}

/** The old page goes and the next one comes: the window stays as tall as it was, or the browser would scroll. */
export const holdHeight = (on: boolean) => { document.documentElement.style.minHeight = on ? `${document.documentElement.scrollHeight}px` : ''; };

/** To the top of a page that has just come. */
export function resetScroll() {
  glided = -GLIDE;
  scrollTo(0, 0);
  holdHeight(false);
}

/** Safari on an iPhone may report the place of the page before once more, and then the page stands there. Until the returned function is called, this puts it back. */
export function stay(y: number, on: () => boolean) {
  const look = () => { if (on() && Math.abs(scrollY - y) > 1) scrollTo(0, y); };
  gsap.ticker.add(look);
  return () => { look(); gsap.ticker.remove(look); };
}

/**
 * An address like /services#motion lands on its section, with the room set by scroll-margin. After a
 * page change it is there at once. On the page that is open it glides, and the keyboard goes on from there.
 */
export function jumpToHash(glide = false) {
  const el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!el) return;
  scrollToY(Math.max(0, el.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(el).scrollMarginTop)), !glide);
  if (!glide) return;
  if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
  el.focus({ preventScroll: true });
}
