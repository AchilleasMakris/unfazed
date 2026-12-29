// A page change is the same movement as from one section to the next: the page that is open stands
// still, and the next one comes up over it behind the curve. Once, without closing anything first.
//
// The next page loads while the old one is still there. React has it ready and waits at the gate
// (`hold`, see next.tsx), then the browser takes a picture of the old page and the two change places.
// In browsers without view transitions a sheet in the colour of the night comes up instead. The next
// page starts on the same colour, so it only has to come out of it. With reduced motion it is a fade.
import { gsap } from 'gsap';
import { corner, sheet, TRAVEL, TURN, TURN_EASE } from './curve';
import { prefersReducedMotion } from './env';

const WASH = 0.75; // how blue the old page gets while it is covered

interface Change { from: string; before: () => void; gate: Promise<void>; open: () => void; opened: boolean; begun: boolean; cover?: gsap.core.Animation }

/** A picture of what the next page opens with, for the sheet in older browsers. */
export type StandIn = (link: HTMLElement) => HTMLElement | undefined;
let standIn: StandIn = () => undefined;
export const setStandIn = (make: StandIn) => { standIn = make; };

let now: Change | undefined;
let landed: (() => void) | undefined; // tells the browser that the next page is in place
let view: ViewTransition | undefined;
let picture: HTMLElement | undefined;
let slow = 0;

const page = () => document.documentElement;
const curtain = () => document.getElementById('curtain')!; // washes the old page blue; its child is the sheet
const cloth = () => curtain().firstElementChild as HTMLElement;
const native = () => 'startViewTransition' in document && !prefersReducedMotion();
const loading = (on: boolean) => { clearTimeout(slow); if (on) slow = window.setTimeout(() => page().classList.add('is-loading'), 300); else page().classList.remove('is-loading'); };

function hide() {
  gsap.killTweensOf(curtain());
  gsap.set(curtain(), { autoAlpha: 0 });
  curtain().style.removeProperty('--wash');
  cloth().style.clipPath = '';
  picture?.remove();
  picture = undefined;
}

function coverUp(link?: HTMLElement) {
  hide();
  if (prefersReducedMotion()) return gsap.to(curtain(), { autoAlpha: 1, duration: 0.2 });
  picture = link && standIn(link);
  if (picture) cloth().append(picture);
  const at = { way: 0 }, w = innerWidth, h = innerHeight;
  const draw = () => {
    curtain().style.setProperty('--wash', (Math.min(1, at.way / 0.7) * WASH).toFixed(3));
    cloth().style.clipPath = sheet(at.way, w, h);
    if (picture) picture.style.transform = `translate3d(0, ${((1 - at.way) * TRAVEL * h).toFixed(1)}px, 0)`;
  };
  draw();
  gsap.set(curtain(), { autoAlpha: 1 });
  return gsap.to(at, { way: 1, duration: TURN * 0.8, ease: 'turn', onUpdate: draw }); // a little faster: this sheet is empty when it arrives
}

/** Someone goes to another page. `before` runs right before the old page leaves. */
export function announce(from: string, before: () => void, link?: HTMLElement) {
  finish();
  let open = () => {};
  const gate = new Promise<void>((done) => { open = done; });
  now = { from, before, gate, open, opened: false, begun: false, cover: native() ? undefined : coverUp(link) };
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
    page().classList.add('is-covered'); // the next page holds its opening
    change.before();
    change.opened = true;
    change.open();
  };
  if (change.cover) {
    await change.cover;
    swap();
    return;
  }
  view = document.startViewTransition(() => new Promise<void>((done) => { landed = done; swap(); }));
  view.ready.then(rise).catch(() => page().classList.remove('is-covered')); // a window that is hidden has no transition
}

/** The next page comes up over the picture of the old one. */
function rise() {
  const h = innerHeight, r = corner(innerWidth, h), timing = { duration: TURN * 1000, easing: TURN_EASE, fill: 'both' } as const;
  page().animate({
    transform: [`translateY(${TRAVEL * h}px)`, 'translateY(0px)'],
    clipPath: [`inset(${(1 - TRAVEL) * h}px 0px ${-r}px 0px round ${r}px 0px 0px 0px)`, 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)'],
  }, { ...timing, pseudoElement: '::view-transition-new(root)' });
  page().animate({ opacity: [1, 1 - WASH] }, { ...timing, duration: TURN * 700, pseudoElement: '::view-transition-old(root)' });
  setTimeout(() => page().classList.remove('is-covered'), TURN * 380);
}

/** The next page is in place. Ends when it stands there. */
export async function land() {
  now = undefined;
  if (landed) {
    const opening = view!.finished;
    await ready(150);
    landed?.();
    landed = undefined;
    await opening.catch(() => {});
    return;
  }
  const same = !!picture;
  if (same) await ready(400);
  page().classList.remove('is-covered');
  if (same) hide();
  else await gsap.to(curtain(), { autoAlpha: 0, duration: 0.25, overwrite: true, onComplete: hide });
}

/** The website that a project opens with, when it is nearly there. */
const ready = (most: number) => {
  const image = document.querySelector<HTMLImageElement>('.arrive__site img');
  return image && Promise.race([image.decode().catch(() => {}), new Promise((done) => setTimeout(done, most))]);
};

/** Someone already goes on, or back: whatever still moves is at its end now. */
export function finish() {
  now?.open(); // or React would wait for a gate that nobody opens
  now = undefined;
  loading(false);
  landed?.();
  landed = undefined;
  view?.skipTransition();
  view = undefined;
  page().classList.remove('is-covered');
  hide();
}
