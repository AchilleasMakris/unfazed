// What moves while the page scrolls, as data attributes. There are two reveals, and both play once:
//
//   data-text     a title fades in and rises a little, as one piece and at once, so that nobody reads
//                 the text below it first.
//   data-show     the pictures inside a frame settle into it. They are there from the start, so nobody
//                 ever scrolls past an empty frame.
//
// data-alive has the class is-on while it can be seen, for a drawing that keeps moving by itself.
// Plain text does not move. The opening of the first page is CSS (components/OnMount.tsx) and does not wait for this.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger);

function text(el: HTMLElement) {
  gsap.fromTo(el, { opacity: 0, y: '0.75rem' }, { opacity: 1, y: 0, duration: 0.5, ease: 'soft', clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top bottom', once: true } });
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
