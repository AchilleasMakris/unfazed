// Page lifecycle. No DOM access at import time (SSR-safe). The Next adapter calls:
//   boot(setup)            once, on first load
//   leave() → cleanup()    before the route swaps (leave runs in parallel with the fetch)
//   enter()                after the new page is in the DOM
// Components hook in with usePage(fn): it runs inside a gsap.context, so tweens and ScrollTriggers
// are reverted on navigation. Return a cleanup for anything else.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './env';
import { initReveals } from './reveal';
import { initScroll, jumpToHash, resetScroll, startScroll, stopScroll } from './scroll';
import { playEnter, playLeave } from './transition';

export { onScroll, scrollState, scrollToTarget, stopScroll, startScroll } from './scroll';
export { setTransition } from './transition';
export { ease, isTouch, isMobile, prefersReducedMotion } from './env';

export type PageFn = () => void | (() => void);
const pageFns = new Set<PageFn>();
const cleanups: (() => void)[] = [];
let ctx: gsap.Context | null = null;
let ready = false;
let booted = false;

export function onPage(fn: PageFn) {
  pageFns.add(fn);
  if (ready) runPageFn(fn);
  return () => { pageFns.delete(fn); };
}

function runPageFn(fn: PageFn) {
  ctx?.add(() => {
    const c = fn();
    if (typeof c === 'function') cleanups.push(c);
  });
}

function syncFlags() {
  const h = document.documentElement.classList;
  h.add('js');
  h.toggle('motion', !prefersReducedMotion());
}

function initPage() {
  syncFlags();
  ctx = gsap.context(() => { initReveals(document); });
  ready = true;
  pageFns.forEach(runPageFn);
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

export async function boot(setup?: () => void) {
  if (booted) return;
  booted = true;
  syncFlags();
  initScroll();
  setup?.();
  // Line breaks depend on the real fonts, but a slow font must never hold the page.
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]);
  initPage();
}

/** Play the leave animation. Resolves when the screen is covered. */
export async function leave() {
  stopScroll();
  await playLeave();
  document.documentElement.classList.add('is-covered');
}

/** Tear down the current page: reverts every tween, ScrollTrigger and split. */
export function cleanup() {
  if (!ready) return;
  ready = false;
  cleanups.splice(0).forEach((c) => c());
  ctx?.revert();
  ctx = null;
}

/** Start the new page. `transition: false` for back/forward, where no leave ran. */
export async function enter({ transition = true, scrollTop = true } = {}) {
  if (!booted) return;
  cleanup();
  if (scrollTop) resetScroll();
  initPage();
  if (scrollTop) jumpToHash();
  const opening = transition ? playEnter() : Promise.resolve();
  document.documentElement.classList.remove('is-covered');
  await opening;
  startScroll();
}
