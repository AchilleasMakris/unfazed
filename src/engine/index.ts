// Page lifecycle. No DOM access at import time (SSR-safe). The Next adapter calls:
//   boot()          once, on first load
//   leave(from)     when a link is pressed; the old page is torn down when the next one takes its place
//   enter()         after the new page is in the DOM
// Components hook in with usePage(fn): it runs inside a gsap.context, so tweens and ScrollTriggers
// are reverted on navigation. Return a cleanup for anything else.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { watchSpeed } from './calm';
import { wholeCells } from './cells';
import { prefersReducedMotion } from './env';
import { watchHeight } from './grow';
import { measure } from './measure';
import { opening } from './opening';
import { keepPlace } from './place';
import { initReveals } from './reveal';
import { endGlide, jumpToHash, resetScroll, startSmooth, stay } from './scroll';
import { announce, finish, keepGrid, land, nearly, type Point } from './turn';

export { isCalm } from './calm';
export { endGlide, jumpToHash, scrollToY } from './scroll';
export { closeGrid, finish, goAway, hold, openGrid, type Point } from './turn';
export { canHover, focusRing, prefersReducedMotion } from './env';
export { follow } from './follow';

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

/** The opening of a page plays once, on the first page of a visit. */
const opened = () => document.documentElement.classList.add('has-opened');

/** Back or forward: the page that is open goes at once. */
export function awaitPage(on: boolean) {
  waiting = on;
  if (on) opened();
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

/** `complete`: what can be seen at once is simply there. */
function initPage(complete = false) {
  syncFlags();
  ctx = gsap.context(() => initReveals(complete));
  runPageFn(measure);
  runPageFn(wholeCells);
  runPageFn(keepPlace);
  runPageFn(() => watchHeight([...document.getElementById('main')!.children] as HTMLElement[]));
  ready = true;
  waiting = false;
  pageFns.forEach(runPageFn);
  document.documentElement.dataset.ready = ''; // from here on a script that fails is no reason for the plain page
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

export async function boot() {
  if (booted) return;
  booted = true;
  syncFlags();
  startSmooth();
  addEventListener('resize', keepGrid);
  document.addEventListener('touchstart', () => {}, { passive: true }); // without a listener an iPhone shows no :active
  if (!prefersReducedMotion()) watchSpeed();
  // Line breaks depend on the real fonts, but a slow font must never hold the page.
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]);
  const start = () => { if (!change) initPage(); }; // someone may already be on the way to the next page
  await opening(start);
}

/** Someone goes to another page. The old one stays as it is until the next one is ready to come up. */
export function leave(from: string, point: Point) {
  change++;
  announce(from, () => {
    opened();
    endGlide();
    cleanup();
  }, point);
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
  if (!scrollTop) endGlide(); // a page that comes back stands where it was
  if (scrollTop) await nearly();
  else await new Promise(requestAnimationFrame); // the browser first puts the page back where it was
  if (mine !== change) return;
  // From here until land() nothing may wait: the scroll and the new page have to reach the screen together.
  if (scrollTop) {
    resetScroll();
    jumpToHash();
  }
  const at = scrollY; // before anybody can scroll
  initPage(true);
  if (scrollTop) ScrollTrigger.refresh(); // measured before it can be seen
  const leaveIt = scrollTop ? stay(at, () => mine === change && !waiting) : undefined; // not when "back" already brings the old page to its place
  if (transition) await land();
  else finish();
  leaveIt?.();
}
