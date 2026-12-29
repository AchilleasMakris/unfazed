// What moves while the page scrolls, as data attributes. There are two reveals, and both play once:
//
//   data-text     the words of a title fade in and rise a little, one after another, `data-delay` in
//                 seconds. The headline of the first page moves in the same way.
//   data-show     the pictures inside a frame settle into it. They are there from the start, so nobody
//                 ever scrolls past an empty frame.
//
// data-alive has the class is-on while it can be seen, for a drawing that keeps moving by itself.
// Plain text does not move. The opening of the first page is CSS (components/OnMount.tsx) and does not wait for this.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { prefersReducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger, SplitText);

const delay = (el: HTMLElement) => parseFloat(el.dataset.delay ?? '') || 0;

function text(el: HTMLElement) {
  const split = SplitText.create(el, { type: 'words', wordsClass: 'word', aria: 'none' }); // whole words still read normally
  gsap.set(el, { opacity: 1 });
  // It starts with the first line of the title at the edge of the window, because the text beside it is there already.
  gsap.from(split.words, { opacity: 0, yPercent: 40, duration: 0.7, stagger: 0.04, delay: delay(el), ease: 'soft', onComplete: () => split.revert(), scrollTrigger: { trigger: el, start: 'top bottom', once: true } }); // back to plain text
}

function show(el: HTMLElement) {
  gsap.fromTo(el.querySelectorAll('img'), { scale: 1.08 }, { scale: 1, duration: 1.4, ease: 'soft', clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
}

/** `complete`: the page came up on the sheet of a page change, or it comes back. What can be seen already is there and does not play. */
export function initReveals(complete = false) {
  if (prefersReducedMotion()) return;
  const each = (name: string, effect: (el: HTMLElement) => void) => document.querySelectorAll<HTMLElement>(`[data-${name}]`).forEach((el) => {
    if (!complete || el.getBoundingClientRect().top >= innerHeight) effect(el);
    else if (name === 'text') gsap.set(el, { opacity: 1 });
  });
  each('text', text);
  each('show', show);
  document.querySelectorAll('[data-alive]').forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 85%', end: 'bottom top', toggleClass: 'is-on' }));
}
