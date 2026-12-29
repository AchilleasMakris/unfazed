// A page change is the same movement as from one section to the next: the page that is open stands
// still, and the next one comes up over it behind the curve. Once, without closing anything first.
//
// The next page loads while the old one is still there. React has it ready and waits at the gate
// (`hold`, see next.tsx), then the browser takes a picture of the old page and the two change places.
// In browsers without view transitions a sheet in the colour of the night comes up instead. The next
// page starts on the same colour, so it only has to come out of it. With reduced motion it is a fade.
//
// Two cases go without the curve, or the same website would come up over itself. One that already
// fills the window stays there: the page glides to where it stands alone, and only the plate changes.
// One on a card in the list of projects grows until it fills the window.
import { gsap } from 'gsap';
import { isCalm } from './calm';
import { corner, sheet, TRAVEL, TURN, TURN_EASE } from './curve';
import { prefersReducedMotion } from './env';
import { glideTo, holdHeight } from './scroll';
import { reach } from './sheets';

const WASH = 0.75; // how blue the old page gets while it is covered

interface Change { from: string; before: (seen: boolean) => void; gate: Promise<void>; open: () => void; opened: boolean; begun: boolean; cover?: gsap.core.Animation; link?: HTMLElement; stand?: number; card?: HTMLElement; film?: HTMLElement; there?: Promise<unknown> }

/** A picture of what the next page opens with, for the sheet in older browsers. `empty`: it need not have loaded, only its size and place matter. */
export type StandIn = (link: HTMLElement, empty?: boolean) => HTMLElement | undefined;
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

/** Where the page has to stand so that the website of this link fills the window. Only links that show one have `data-stand`. */
function standOf(link?: HTMLElement) {
  if (link?.dataset.stand === undefined || prefersReducedMotion()) return;
  const stand = Math.ceil(Number(link.dataset.stand) || reach(link, 0));
  return scrollY > stand && scrollY <= stand + Number(link.dataset.alone ?? 0) ? scrollY : stand;
}

/** The website of a card in the list of projects, when most of it can be seen. */
function cardOf(link?: HTMLElement) {
  const card = link?.querySelector<HTMLElement>('.stop__view');
  if (!card || !native() || isCalm()) return;
  const { left, width, top, bottom, height } = card.getBoundingClientRect(), from = Math.max(top, 0), to = Math.min(bottom, innerHeight);
  return to - from > height / 2 && card.contains(document.elementFromPoint(left + width / 2, (from + to) / 2)) ? card : undefined; // the next sheet may lie over it
}

/** The card shows what the project opens with: the first view of the website, cut like the window will cut it, and no film. */
function settle(card: HTMLElement, link: HTMLElement) {
  card.classList.add('is-going');
  const film = card.querySelector('video'), site = standIn(link, true), to = { x: 0, y: 0, scale: 1 };
  if (site) { // the curtain cannot be seen, and is as large as the window
    cloth().append(site);
    const { left, top, width } = site.querySelector('img')!.getBoundingClientRect(), size = card.offsetWidth / innerWidth;
    Object.assign(to, { x: left * size, y: top * size, scale: width / innerWidth });
    site.remove();
  }
  const own = card.querySelector('picture')!, below = card.offsetHeight - to.y - own.offsetHeight * to.scale;
  if (below > 1) { // in a very wide window the website is cut at the top, so the card gets lower too
    const { borderRadius } = getComputedStyle(card);
    gsap.fromTo(card, { clipPath: `inset(0px 0px 0px 0px round ${borderRadius})` }, { clipPath: `inset(0px 0px ${below}px 0px round ${borderRadius})`, duration: 0.2, ease: 'power2.out', overwrite: true });
  }
  return new Promise<void>((done) => {
    gsap.to(own, { ...to, transformOrigin: '0 0', duration: 0.2, ease: 'power2.out', overwrite: true, onComplete: () => {
      if (film) film.style.display = 'none'; // Safari would take a picture of it although it is clear
      done();
    } });
  });
}

/** A website on the homepage that is moving becomes its picture again, because the project opens with that. */
const quieten = (film: HTMLElement) => new Promise<void>((done) => {
  gsap.to(film, { opacity: 0, duration: 0.15, ease: 'none', overwrite: true, onComplete: () => { film.style.display = 'none'; done(); } }); // or Safari would take a picture of it although it is clear
});

/** Someone goes elsewhere after all. */
function unsettle(card: HTMLElement) {
  card.classList.remove('is-going');
  card.querySelector('video')?.style.removeProperty('display');
  gsap.set(card, { clearProps: 'clipPath', overwrite: true });
  gsap.set(card.querySelector('picture'), { clearProps: 'transform', overwrite: true });
}

/** The same website lies still on top while the pages change places below it. */
function coverStill(link: HTMLElement) {
  picture = standIn(link);
  if (!picture) return;
  cloth().append(picture);
  return gsap.to(curtain(), { autoAlpha: 1, duration: 0.25 });
}

/** Firefox takes the picture of a page as if nothing on it was held by `position: sticky`. So what is held is put there for real, until the picture is taken. */
function pin() {
  if (!CSS.supports('-moz-appearance', 'none')) return () => {};
  const held = [...document.querySelectorAll<HTMLElement>('#main *')].filter((el) => getComputedStyle(el).position === 'sticky').map((el) => [el, el.getBoundingClientRect().top] as const);
  for (const [el, top] of held) { // from the outside in, because a held part can have another one inside
    el.style.position = 'relative';
    el.style.top = '0px';
    el.style.top = `${top - el.getBoundingClientRect().top}px`;
  }
  return () => held.forEach(([el]) => { el.style.position = el.style.top = ''; });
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

/** Someone goes to another page. `before` runs right before the old page leaves. `seen`: Safari still draws it for some frames after that, so nothing on it may move. */
export function announce(from: string, before: (seen: boolean) => void, link?: HTMLElement) {
  finish();
  let open = () => {};
  const gate = new Promise<void>((done) => { open = done; });
  const stand = standOf(link), still = stand !== undefined, card = still ? undefined : cardOf(link);
  const film = still ? link!.closest('.window.is-alive')?.querySelector<HTMLElement>('.window__film') ?? undefined : undefined;
  const there = still ? Promise.all([glideTo(stand, Math.min(0.45, 0.25 + Math.abs(stand - scrollY) / (4 * innerHeight))), film && quieten(film)]) : card && settle(card, link!);
  now = { from, before, gate, open, opened: false, begun: false, link, stand, card, film, there, cover: native() || still ? undefined : coverUp(link) };
  page().classList.toggle('is-still', still); // until the project has opened, see moveOn() in index.ts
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
  const still = change.stand !== undefined, quiet = still && native();
  if (still) {
    loading(false); // the next page is there
    await change.there;
    await glideTo(change.stand!, 0.3); // someone went on scrolling while the page was loading
    if (change !== now) return;
    if (!quiet) change.cover = coverStill(change.link!);
  } else {
    await change.there;
    if (change !== now) return;
  }
  const swap = () => {
    if (change !== now) { landed?.(); return; } // "back" was faster
    loading(false);
    if (!quiet) page().classList.add('is-covered'); // the next page holds its opening
    holdHeight(true);
    change.before(native());
    if (quiet) page().classList.add('is-back'); // what it opens with is already there
    change.opened = true;
    change.open();
  };
  if (!native()) {
    await change.cover;
    swap();
    return;
  }
  const partner = still ? change.link!.querySelector<HTMLElement>('.window__plate') : change.card, unpin = pin();
  partner?.style.setProperty('view-transition-name', still ? 'plate' : 'site'); // the next page has one of the same name, see base.css
  page().classList.toggle('is-grow', !!change.card);
  page().classList.add('is-turning'); // the menu stands where it will be when the next page is measured
  view = document.startViewTransition(() => new Promise<void>((done) => {
    unpin();
    partner?.style.removeProperty('view-transition-name');
    landed = done;
    swap();
  }));
  const measured = () => page().classList.remove('is-turning');
  view.ready.then(measured, measured);
  view.ready.then(still ? undefined : change.card ? grow : rise).catch(() => page().classList.remove('is-covered')); // a window that is hidden has no transition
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

/** The card becomes the window. The browser does that, and the plate comes in near the end. */
function grow() {
  setTimeout(() => page().classList.remove('is-covered'), 450);
}

/** What the next page opens with is nearly there. Not when a sheet in our colour comes first, see land(). */
export const nearly = () => (landed ? ready(150) : undefined);

/** The next page is in place. Ends when it stands there, and tells whether its website had filled the window before. */
export async function land() {
  const still = now?.stand !== undefined;
  now = undefined;
  if (landed) {
    const mine = view!;
    landed();
    landed = undefined;
    await (still ? mine.ready : mine.finished).catch(() => {}); // a website that lies still can move on while its plate changes
    if (view === mine) page().classList.remove('is-grow');
    return still;
  }
  if (picture) await ready(400);
  else document.querySelectorAll<HTMLElement>('.mount').forEach((title) => title.style.setProperty('--wait', '0s')); // the sheet was empty for long enough
  page().classList.remove('is-covered');
  if (prefersReducedMotion()) await gsap.to(curtain(), { autoAlpha: 0, duration: 0.25, overwrite: true, onComplete: hide });
  else hide(); // the page starts on the same colour
  return still;
}

/** A project that came without the curve has opened. */
export async function settled() {
  const mine = view;
  await mine?.finished.catch(() => {});
  if (view === mine) page().classList.remove('is-still');
}

/** From a page that stands outside the site, the 404 of an unknown address: the sheet comes up and the browser loads the next page. */
export async function goAway(href: string, link?: HTMLElement) {
  addEventListener('pageshow', () => { loading(false); hide(); }, { once: true }); // someone who comes back finds it open
  loading(true);
  await coverUp(link);
  location.href = href;
}

/** The website that a project opens with, when it is nearly there. */
const ready = (most: number) => {
  const image = document.querySelector<HTMLImageElement>('.arrive__site img');
  return image && Promise.race([image.decode().catch(() => {}), new Promise((done) => setTimeout(done, most))]);
};

/** Someone already goes on, or back: whatever still moves is at its end now. */
export function finish() {
  now?.open(); // or React would wait for a gate that nobody opens
  if (now?.card) unsettle(now.card);
  if (now?.film) gsap.set(now.film, { clearProps: 'opacity,display', overwrite: true });
  now = undefined;
  loading(false);
  holdHeight(false);
  landed?.();
  landed = undefined;
  view?.skipTransition();
  view = undefined;
  page().classList.remove('is-covered', 'is-still', 'is-grow', 'is-turning');
  hide();
}
