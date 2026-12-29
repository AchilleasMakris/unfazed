// Smooth scroll on ONE clock: Lenis is driven by gsap.ticker, ScrollTrigger reads Lenis.
// Reduced motion → native scroll, no Lenis.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './env';
import { reach } from './sheets';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
const drive = (time: number) => lenis?.raf(time * 1000);

export function initScroll() {
  if (lenis || prefersReducedMotion()) return;
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(drive);
  gsap.ticker.lagSmoothing(0);
}

/** For computers that cannot keep up. The browser scrolls by itself from here on. */
export function endSmoothScroll() {
  gsap.ticker.remove(drive);
  lenis?.destroy();
  lenis = null;
}

export const stopScroll = () => lenis?.stop();
export const startScroll = () => lenis?.start();

/** Stops a glide that is under way, and leaves the page free to scroll. */
export const endGlide = () => { lenis?.stop(); lenis?.start(); };

/** The old page goes and the next one comes: the window stays as tall as it was, or the browser would scroll. */
export const holdHeight = (on: boolean) => { document.documentElement.style.minHeight = on ? `${document.documentElement.scrollHeight}px` : ''; };

/** To the top of a page that has just come. */
export function resetScroll() {
  lenis?.scrollTo(0, { immediate: true, force: true });
  if (scrollY > 0) scrollTo(0, 0); // Lenis may believe that it is there already
  holdHeight(false);
}

/** Safari on an iPhone may report the place of the page before once more, and then the page stands there. Until the returned function is called, this puts it back. */
export function stay(y: number) {
  const look = () => { if (Math.abs(scrollY - y) > 1) scrollTo(0, y); };
  gsap.ticker.add(look);
  return () => { look(); gsap.ticker.remove(look); };
}

/** Glides to a place on the page that is open. `now` jumps, so a glide never fights the keyboard. */
export function scrollToY(y: number, now = false) {
  if (!lenis) { scrollTo(0, y); return; }
  if (now) lenis.resize(); // the page may just have changed its height
  lenis.scrollTo(y, { immediate: now });
}

/** Glides there in this many seconds, and is done when it stands there. Nobody can scroll away meanwhile. */
export function glideTo(y: number, seconds: number) {
  if (Math.abs(scrollY - y) < 2) return;
  const at = { y: scrollY };
  const there = new Promise<void>((done) => {
    if (lenis) lenis.scrollTo(y, { duration: seconds, easing: gsap.parseEase('power2.inOut'), lock: true, force: true, onComplete: () => done() });
    else gsap.to(at, { y, duration: seconds, ease: 'power2.inOut', onUpdate: () => scrollTo(0, at.y), onComplete: done });
  });
  // A finger that is still moving the page wins over the glide, and then nobody says that it is over.
  return Promise.race([there, new Promise<void>((done) => setTimeout(done, seconds * 1000 + 200))]);
}

const HANDS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
let endDrift = () => {};
/** The page moves on by itself, and whoever touches it takes over at once. `done` runs in either case. */
export function drift(y: number, seconds: number, done: () => void) {
  if (!lenis) { done(); return; }
  const take = () => { endDrift(); lenis?.stop(); lenis?.start(); };
  endDrift = () => {
    endDrift = () => {};
    HANDS.forEach((name) => removeEventListener(name, take, true));
    done();
  };
  HANDS.forEach((name) => addEventListener(name, take, { capture: true, passive: true })); // before Lenis hears of it
  lenis.scrollTo(y, { duration: seconds, easing: gsap.parseEase('power2.inOut'), onComplete: () => endDrift() });
}
export const stopDrift = () => endDrift();

/**
 * An address like /services#motion lands on its section, with the room set by scroll-margin. After a
 * page change it is there at once. On the page that is open it glides, and the keyboard goes on from there.
 */
export function jumpToHash(glide = false) {
  const el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!el) return;
  const y = reach(el, parseFloat(getComputedStyle(el).scrollMarginTop));
  if (lenis) {
    lenis.resize(); // it may still know the height of the page before
    lenis.scrollTo(y, glide ? {} : { immediate: true, force: true });
  }
  else scrollTo(0, y);
  if (!glide) return;
  if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
  el.focus({ preventScroll: true });
}
