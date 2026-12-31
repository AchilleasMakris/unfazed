// Scrolling. With a mouse or a trackpad Lenis lets the page glide a little behind the hand. A finger
// scrolls the page itself: phones do that better than any script, and Lenis would make them wait for one.
// The rest brings a page to a place: its top, a section of it, or where it was.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { cellSize } from './cells';
import { canHover, prefersReducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger);

const PACE = 0.15; // the part of the way that is left, taken in each frame. Lower is softer and slower: 0.1 felt sluggish
const GLIDE = 0.9; // seconds to a section of the page
const LONGEST = 1200; // milliseconds, longer than any browser takes for a glide of its own

let lenis: Lenis | undefined;
let glided = -LONGEST;

export function startSmooth() {
  if (lenis || prefersReducedMotion() || !canHover()) return;
  lenis = new Lenis({
    lerp: PACE,
    autoRaf: true, // it only draws while the page moves
    autoResize: false, naiveDimensions: true, // asks the page how tall it is. What it remembers is wrong for a moment after "back"
    virtualScroll: ({ deltaX, deltaY, event }) => {
      if (/is-(turning|menu|opening)/.test(document.documentElement.className)) { if (event.cancelable) event.preventDefault(); return false; } // the page is behind the cells
      return Math.abs(deltaY) > Math.abs(deltaX); // sideways belongs to the browser: the row of steps, and "back" with two fingers
    },
    prevent: (el) => el.matches('textarea, .menu') && el.scrollHeight > el.clientHeight, // they scroll by themselves
  });
  lenis.on('scroll', ScrollTrigger.update);
  // The page comes to rest on a whole cell, so its lines meet the menu. Only after the step of a mouse wheel,
  // while the page still glides: a trackpad ends in small steps, and there the page stays where the fingers left it.
  let rest = 0, began: number | undefined;
  lenis.on('virtual-scroll', ({ deltaY }) => {
    clearTimeout(rest);
    if (Math.abs(deltaY) < 40) { began = undefined; return; }
    began ??= scrollY;
    rest = window.setTimeout(() => {
      if (!lenis || document.documentElement.classList.contains('is-turning')) return;
      const u = cellSize(), way = Math.sign(deltaY);
      let y = Math.round(lenis.targetScroll / u) * u;
      if ((y - began!) * way < 2) y += way * u; // one small step on a wide window goes on to the next line, and never back
      began = undefined;
      if (y >= 0 && y < lenis.limit && Math.abs(y - lenis.targetScroll) > 1) lenis.scrollTo(y, { lerp: PACE });
    }, 110);
  });
  addEventListener('keydown', endGlide, true); // the last bit of a glide cannot be seen, and would hold on to the page when someone presses Home
}

/** For a computer that cannot keep up. The browser scrolls by itself from here on. */
export function endSmooth() {
  lenis?.destroy();
  lenis = undefined;
}

/** There at once. Lenis learns about it in the same moment, or it would glide on from the old place. */
function jump(y: number) {
  scrollTo(0, y);
  lenis?.reset();
}

/** To a place on the page that is open. `now` jumps. */
export function scrollToY(y: number, now = false) {
  if (now || prefersReducedMotion()) jump(y);
  else if (lenis) lenis.scrollTo(y, { duration: GLIDE, easing: gsap.parseEase('turn') });
  else {
    glided = performance.now();
    scrollTo({ top: y, behavior: 'smooth' });
  }
}

/** Stops a glide that is under way, or it carries on into the page that comes. */
export function endGlide() {
  if (lenis) lenis.reset();
  else if (performance.now() - glided < LONGEST) scrollTo(0, scrollY);
  glided = -LONGEST;
}

/** The old page goes and the next one comes: the window stays as tall as it was, or the browser would scroll. */
export const holdHeight = (on: boolean) => { document.documentElement.style.minHeight = on ? `${document.documentElement.scrollHeight}px` : ''; };

/** To the top of a page that has just come. */
export function resetScroll() {
  glided = -LONGEST;
  jump(0);
  holdHeight(false);
}

/** Safari on an iPhone may report the place of the page before once more, and then the page stands there. Until the returned function is called, this puts it back. */
export function stay(y: number, on: () => boolean) {
  const look = () => { if (on() && Math.abs(scrollY - y) > 1) jump(y); };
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
