// Smooth scroll on ONE clock: Lenis is driven by gsap.ticker, ScrollTrigger reads Lenis.
// Reduced motion → native scroll, no Lenis.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

export function initScroll() {
  if (lenis || prefersReducedMotion()) return;
  // The smoothing set in Framer. Links to a section keep the room set with scroll-margin in base.css.
  lenis = new Lenis({ duration: 2, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

export const stopScroll = () => lenis?.stop();
export const startScroll = () => lenis?.start();

export function resetScroll() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else scrollTo(0, 0);
}

/** Moves up to the start of the page that is open. */
export const scrollToTop = () => (lenis ? lenis.scrollTo(0) : scrollTo(0, 0));

/** After a page change, an address like /services#motion lands on its section. */
export function jumpToHash() {
  const el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!el) return;
  if (lenis) {
    lenis.resize(); // it still knows the height of the page before
    lenis.scrollTo(el, { immediate: true, force: true });
  }
  else el.scrollIntoView();
}
