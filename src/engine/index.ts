// Page lifecycle. No DOM access at import time (SSR-safe). The Next adapter calls:
//   boot(setup)            once, on first load
//   leave() → cleanup()    before the route swaps (leave runs in parallel with the fetch)
//   enter()                after the new page is in the DOM
// Components hook in with usePage(fn): it runs inside a gsap.context, so tweens and ScrollTriggers
// are reverted on navigation. Return a cleanup for anything else.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { watchSpeed } from './calm';
import { prefersReducedMotion } from './env';
import { initReveals } from './reveal';
import { initScroll, jumpToHash, resetScroll, startScroll, stopScroll } from './scroll';
import { hideCurtain, hurryEnter, playEnter, playLeave } from './transition';

export { isCalm } from './calm';
export { endGlide, jumpToHash, scrollToY } from './scroll';
export { setTransition } from './transition';
export { canHover, follower, prefersReducedMotion } from './env';

export type PageFn = () => void | (() => void);
const pageFns = new Set<PageFn>();
const cleanups: (() => void)[] = [];
let ctx: gsap.Context | null = null;
let ready = false;
let booted = false;
let waiting = false; // the page that comes back is on its way in, and starts as a whole
let change = 0; // counts page changes, so an older one can see that a newer one took over

export function onPage(fn: PageFn) {
  pageFns.add(fn);
  if (ready && !waiting) runPageFn(fn);
  return () => { pageFns.delete(fn); };
}

/** Back or forward: the next page shows as it was, so what plays on arrival does not play again. */
export function awaitPage(on: boolean) {
  waiting = on;
  if (on) document.documentElement.classList.add('is-back');
}

function runPageFn(fn: PageFn) {
  ctx?.add(() => {
    try {
      const c = fn();
      if (typeof c === 'function') cleanups.push(c);
    } catch (error) { console.error(error); } // one section that fails never stops the others
  });
}

const syncFlags = () => document.documentElement.classList.toggle('motion', !prefersReducedMotion());

function initPage(arrived = false) {
  syncFlags();
  ctx = gsap.context(() => { initReveals(arrived); });
  ready = true;
  waiting = false;
  pageFns.forEach(runPageFn);
  document.documentElement.dataset.ready = ''; // from here on a script that fails is no reason for the plain page
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

export async function boot(setup?: () => void) {
  if (booted) return;
  booted = true;
  syncFlags();
  initScroll();
  if (!prefersReducedMotion()) watchSpeed();
  setup?.();
  // Line breaks depend on the real fonts, but a slow font must never hold the page.
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]);
  if (!change) initPage(); // a quick click may already have started the next page
}

/** Plays the leave animation. True when the screen is covered, false when a newer page change took over. */
export async function leave(link?: HTMLElement) {
  const mine = ++change;
  stopScroll();
  await hurryEnter();
  if (mine !== change) return false;
  await playLeave(link);
  if (mine !== change) return false;
  document.documentElement.classList.add('is-covered');
  document.documentElement.classList.remove('is-back');
  return true;
}

/** Tear down the current page: reverts every tween, ScrollTrigger and split. */
export function cleanup() {
  if (!ready) return;
  ready = false;
  cleanups.splice(0).forEach((c) => c());
  ctx?.revert();
  ctx = null;
}

/** Start the page that is in the DOM now. `transition: false` opens it at once, for back and forward. */
export async function enter({ transition = true, scrollTop = true } = {}) {
  if (!booted) return;
  const mine = ++change;
  cleanup();
  if (scrollTop) resetScroll();
  else await new Promise(requestAnimationFrame); // the browser first puts the page back where it was
  if (mine !== change) return;
  initPage(!scrollTop);
  if (scrollTop) jumpToHash();
  const opening = transition ? playEnter() : hideCurtain();
  document.documentElement.classList.remove('is-covered');
  await opening;
  if (mine === change) startScroll();
}
