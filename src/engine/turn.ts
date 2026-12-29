// A page change, and the only large movement of the site: the page that is open stands still, and the
// next one comes up over it behind one round corner. It is complete when it comes: nothing on it plays after.
//
// The next page loads while the old one is still there. React has it ready and waits at the gate
// (`hold`, see next.tsx), then the browser takes a picture of the old page and the two change places.
// In browsers without view transitions a sheet in the colour of the night comes up instead, and the next
// page comes out of it. With reduced motion it is a fade. On a phone the open menu is a part of the old
// page: it stays while the next one loads, and that one comes up over it.
import { gsap } from 'gsap';
import { prefersReducedMotion } from './env';
import { holdHeight } from './scroll';

const SECONDS = 0.9;
const EASE = 'cubic-bezier(0.5, 0.05, 0.1, 1)'; // in GSAP the same curve is called `turn`, see env.ts
const TRAVEL = 0.3; // the next page travels this part of the way, so it does not rush through the window
const WASH = 0.75; // how blue the old page gets, or the edge of a dark page could not be seen on a dark one

interface Change { from: string; before: (seen: boolean) => void; gate: Promise<void>; open: () => void; opened: boolean; begun: boolean; cover?: gsap.core.Animation }

let now: Change | undefined;
let landed: (() => void) | undefined; // tells the browser that the next page is in place
let view: ViewTransition | undefined;
let rising: Animation | undefined;
let slow = 0;

const page = () => document.documentElement;
const curtain = () => document.getElementById('curtain')!; // washes the old page blue; its child is the sheet
const cloth = () => curtain().firstElementChild as HTMLElement;
const native = () => 'startViewTransition' in document && !prefersReducedMotion();
const corner = () => Math.min(innerWidth, innerHeight) * 0.6;
const menuOpen = () => !!document.querySelector('.nav__bar.is-open');
const covers = () => page().classList.toggle('over-menu', menuOpen());
const turned = () => page().classList.remove('is-turning', 'over-menu');
const loading = (on: boolean) => { clearTimeout(slow); if (on) slow = window.setTimeout(() => page().classList.add('is-loading'), 300); else page().classList.remove('is-loading'); };

function hide() {
  if (!curtain()) return; // the site broke, and only the page that says so is left
  gsap.killTweensOf(curtain());
  gsap.set(curtain(), { autoAlpha: 0 });
  curtain().style.removeProperty('--wash');
  cloth().style.clipPath = '';
}

/** Firefox takes the picture of a page as if nothing on it was held by `position: sticky`. So what is held is put there for real, until the picture is taken. */
function pin() {
  if (!CSS.supports('-moz-appearance', 'none')) return () => {};
  const held = [...document.querySelectorAll<HTMLElement>('#main *')].filter((el) => getComputedStyle(el).position === 'sticky').map((el) => [el, el.getBoundingClientRect().top] as const);
  for (const [el, top] of held) {
    el.style.position = 'relative';
    el.style.top = '0px';
    el.style.top = `${top - el.getBoundingClientRect().top}px`;
  }
  return () => held.forEach(([el]) => { el.style.position = el.style.top = ''; });
}

function coverUp() {
  hide();
  covers();
  if (prefersReducedMotion()) return gsap.to(curtain(), { autoAlpha: 1, duration: 0.2 });
  const at = { way: 0 }, h = innerHeight, r = corner();
  const draw = () => {
    const left = 1 - at.way;
    curtain().style.setProperty('--wash', (Math.min(1, at.way / 0.7) * WASH).toFixed(3));
    cloth().style.clipPath = `inset(${(left * h).toFixed(1)}px 0px ${(-left * r).toFixed(1)}px 0px round ${(left * r).toFixed(1)}px 0px 0px 0px)`; // longer below, or the browser would shrink the corner of a low strip
  };
  draw();
  gsap.set(curtain(), { autoAlpha: 1 });
  return gsap.to(at, { way: 1, duration: SECONDS * 0.8, ease: 'turn', onUpdate: draw }); // a little faster: this sheet is empty
}

/** Someone goes to another page. `before` runs right before the old page leaves. `seen`: Safari still draws it for some frames after that, so nothing on it may move. */
export function announce(from: string, before: (seen: boolean) => void) {
  finish();
  let open = () => {};
  const gate = new Promise<void>((done) => { open = done; });
  now = { from, before, gate, open, opened: false, begun: false, cover: native() || menuOpen() ? undefined : coverUp() };
  loading(true);
}

/** While React prepares a page: what it has to wait for, if anything. */
export function hold(pathname: string) {
  const change = now;
  if (!change || change.opened || pathname === change.from) return;
  if (!change.begun) {
    change.begun = true;
    queueMicrotask(() => begin(change));
  }
  return change.gate;
}

async function begin(change: Change) {
  const swap = () => {
    if (change !== now) { landed?.(); return; } // "back" was faster
    loading(false);
    holdHeight(true);
    change.before(native());
    change.opened = true;
    change.open();
  };
  if (!native()) {
    if (change === now) await (change.cover ?? coverUp());
    if (change === now) page().classList.add('is-turning');
    swap();
    return;
  }
  const unpin = pin();
  rising = undefined;
  covers();
  page().classList.add('is-turning'); // nothing on the menu fades: it is at once as the next page needs it
  const bar = document.querySelector('.nav')!.getBoundingClientRect().bottom > 0;
  view = document.startViewTransition(() => new Promise<void>((done) => {
    unpin();
    landed = done;
    swap();
  }));
  view.ready.then(() => rise(bar)).catch(() => {}); // a window that is hidden has no transition
}

/** The next page comes up over the picture of the old one. `bar`: the menu had a ground there. It goes as the page below turns blue. */
function rise(bar: boolean) {
  const h = innerHeight, r = corner(), timing = { duration: SECONDS * 1000, easing: EASE, fill: 'both' } as const;
  rising = page().animate({
    transform: [`translateY(${TRAVEL * h}px)`, 'translateY(0px)'],
    clipPath: [`inset(${(1 - TRAVEL) * h}px 0px ${-r}px 0px round ${r}px 0px 0px 0px)`, 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)'],
  }, { ...timing, pseudoElement: '::view-transition-new(root)' });
  const wash = { ...timing, duration: SECONDS * 700 };
  page().animate({ opacity: [1, 1 - WASH] }, { ...wash, pseudoElement: '::view-transition-old(root)' });
  if (bar) page().animate({ opacity: [1, 0] }, { ...wash, pseudoElement: '::view-transition-old(nav)' });
}

/** An open menu goes with the old page and answers nobody. The bar of the next page does, from the moment it practically stands. */
export const menuGoes = () => page().classList.contains('over-menu') && !((rising?.effect?.getComputedTiming().progress ?? 0) > 0.9);

/** The pictures that the next page opens with get a moment to be there when it comes up. */
export async function nearly() {
  const seen = [...document.querySelectorAll<HTMLImageElement>('#main img')].filter((image) => image.getBoundingClientRect().top + scrollY < innerHeight);
  if (seen.length) await Promise.race([Promise.allSettled(seen.map((image) => image.decode())), new Promise((done) => setTimeout(done, 150))]);
}

/** The next page is in place. Ends when it stands there. */
export async function land() {
  now = undefined;
  loading(false);
  if (landed) {
    const mine = view!;
    landed();
    landed = undefined;
    await mine.finished.catch(() => {});
    if (!now) turned();
    return;
  }
  await new Promise<void>((done) => { gsap.to(curtain(), { autoAlpha: 0, duration: 0.3, overwrite: true, onComplete: () => { hide(); done(); }, onInterrupt: done }); });
  if (!now) turned();
}

/** From a page that stands outside the site, the 404 of an unknown address: the sheet comes up and the browser loads the next page. */
export async function goAway(href: string) {
  loading(true);
  if (!menuOpen()) await coverUp();
  location.href = href;
}

/** "Back" came before the next page stood. The browser draws nothing until a change is over, so this one ends before anybody waits for a frame. */
export const thaw = () => view?.skipTransition();

/** Someone already goes on, or back: whatever still moves is at its end now. */
export function finish() {
  now?.open(); // or React would wait for a gate that nobody opens
  now = undefined;
  loading(false);
  holdHeight(false);
  landed?.();
  landed = undefined;
  view?.skipTransition();
  view = undefined;
  turned();
  hide();
}
