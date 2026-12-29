// Page lifecycle. No DOM access at import time (SSR-safe). The Next adapter calls:
//   boot(setup)     once, on first load
//   leave(from)     when a link is pressed; the old page is torn down when the next one takes its place
//   enter()         after the new page is in the DOM
// Components hook in with usePage(fn): it runs inside a gsap.context, so tweens and ScrollTriggers
// are reverted on navigation. Return a cleanup for anything else.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { watchSpeed } from './calm';
import { prefersReducedMotion } from './env';
import { initReveals } from './reveal';
import { drift, initScroll, jumpToHash, resetScroll, stay, startScroll, stopDrift, stopScroll } from './scroll';
import { initSheets } from './sheets';
import { announce, finish, land, nearly, settled } from './turn';

export { isCalm } from './calm';
export { endGlide, jumpToHash, scrollToY } from './scroll';
export { goAway, hold, setStandIn } from './turn';
export { canHover, follower, prefersReducedMotion } from './env';

export type PageFn = () => void | (() => void);
const pageFns = new Set<PageFn>();
const cleanups: (() => void)[] = [];
let ctx: gsap.Context | null = null;
let ready = false;
let booted = false;
let waiting = false; // the next page is on its way in, and starts as a whole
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
  ctx = gsap.context(() => initReveals(arrived));
  if (!prefersReducedMotion()) runPageFn(initSheets);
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

/** Someone goes to another page. The old one stays as it is until the next one is ready to come up. */
export function leave(from: string, link?: HTMLElement) {
  change++;
  startScroll(); // the page before this one may still be on its way in
  announce(from, (seen) => {
    stopScroll();
    document.documentElement.classList.remove('is-back');
    if (seen) waiting = true; // enter() tears it down
    else cleanup();
  }, link);
}

/** Tear down the current page: reverts every tween, ScrollTrigger and split. */
export function cleanup() {
  if (!ready) return;
  ready = false;
  stopDrift();
  cleanups.splice(0).forEach((c) => c());
  ctx?.revert();
  ctx = null;
}

/** Start the page that is in the DOM now. `transition: false` opens it at once, for back and forward. */
export async function enter({ transition = true, scrollTop = true } = {}) {
  if (!booted) return;
  const mine = ++change;
  cleanup();
  if (scrollTop) await nearly();
  else await new Promise(requestAnimationFrame); // the browser first puts the page back where it was
  if (mine !== change) return;
  // From here until land() nothing may wait. Safari shows a scroll at once, also while it holds the
  // picture of the old page, so the scroll and the new page have to reach the screen together.
  if (scrollTop) resetScroll();
  initPage(!scrollTop);
  if (scrollTop) {
    ScrollTrigger.refresh(); // measured before it can be seen
    jumpToHash();
    if (scrollY > 0) document.documentElement.classList.add('is-back'); // it opens at a section, so the title above does not play
  }
  const leaveIt = scrollTop ? stay(scrollY) : undefined;
  const still = transition ? await land() : finish();
  leaveIt?.();
  if (mine !== change) return;
  startScroll();
  if (still) moveOn();
}

/** A project that opened without the curve looks as if nothing had happened. So the camera pulls back by itself until the website stands on its device. */
function moveOn() {
  const opening = document.querySelector<HTMLElement>('.arrive:not(.arrive--still)');
  if (opening && scrollY < 2 && !prefersReducedMotion()) drift((opening.offsetHeight - innerHeight) * 0.55, 1.4, settled);
  else settled();
}
