// The Framer effects that play when something scrolls into view, as data attributes.
//
//   data-text="rise"    words come up one after another
//   data-text="chars"   letters come up one after another
//   data-text="fade"    words go from faint to full
//   data-appear         a block comes in
//
// Optional numbers: data-y, data-x, data-scale (where it starts), data-for (seconds), data-each
// (seconds between parts), data-delay (seconds), data-at (how much must be visible, 0 to 1).
// data-replay plays it again each time it comes back into view.
//
// Effects that play on arrival are plain CSS (components/OnMount.tsx), so they do not wait for this.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { prefersReducedMotion, spring } from './env';

gsap.registerPlugin(ScrollTrigger, SplitText);

const number = (el: HTMLElement, key: string, fallback: number) => {
  const v = parseFloat(el.dataset[key] ?? '');
  return Number.isNaN(v) ? fallback : v;
};

const inView = (el: HTMLElement, fallback: number): ScrollTrigger.Vars => {
  const start = `${number(el, 'at', fallback) * 100}% bottom`;
  return 'replay' in el.dataset
    ? { trigger: el, start, end: 'bottom top', toggleActions: 'play reset play reset' }
    : { trigger: el, start, once: true };
};

function text(el: HTMLElement) {
  const fade = el.dataset.text === 'fade';
  const chars = el.dataset.text === 'chars';
  const split = SplitText.create(el, { type: chars ? 'words,chars' : 'words' });
  gsap.set(el, { visibility: 'visible' });
  gsap.from(chars ? split.chars : split.words, {
    ...(fade ? { opacity: 0.15 } : { opacity: 0, y: number(el, 'y', 60) }),
    duration: number(el, 'for', fade ? 0.8 : 1),
    stagger: number(el, 'each', fade ? 0.03 : 0.08),
    delay: number(el, 'delay', 0),
    ease: fade ? 'soft' : spring(0),
    onComplete: () => split.revert(), // back to plain text
    scrollTrigger: inView(el, 0.5),
  });
}

function appear(el: HTMLElement) {
  gsap.fromTo(el, { autoAlpha: 0, x: number(el, 'x', 0), y: number(el, 'y', 0), scale: number(el, 'scale', 1) }, {
    autoAlpha: 1, x: 0, y: 0, scale: 1,
    duration: number(el, 'for', 1), delay: number(el, 'delay', 0), ease: 'soft',
    scrollTrigger: inView(el, 0.15),
  });
}

export function initReveals(root: ParentNode = document) {
  if (prefersReducedMotion()) return;
  root.querySelectorAll<HTMLElement>('[data-text], [data-appear]').forEach((el) => ('text' in el.dataset ? text(el) : appear(el)));
}
