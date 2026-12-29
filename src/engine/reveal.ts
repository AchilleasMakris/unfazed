// What moves while the page scrolls, as data attributes. There are two reveals, and both play once:
//
//   data-text     the words of a title come up from behind an edge, one after another
//   data-show     a picture or a card fades in and settles, `data-delay` in seconds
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
  const split = SplitText.create(el, { type: 'words', mask: 'words', wordsClass: 'word', aria: 'none' }); // whole words still read normally
  gsap.set(el, { opacity: 1 });
  gsap.from(split.words, { yPercent: 125, duration: 0.8, stagger: 0.04, delay: delay(el), ease: 'soft', onComplete: () => split.revert(), scrollTrigger: { trigger: el, start: 'top 97%', once: true } }); // back to plain text. It starts early, because the text beside it is there already
}

function show(el: HTMLElement) {
  gsap.fromTo(el, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.9, delay: delay(el), ease: 'soft', clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
}

/** `complete`: the page came up on the sheet of a page change, or it comes back. What can be seen already is there and does not play. */
export function initReveals(complete = false) {
  if (prefersReducedMotion()) return;
  const each = (name: string, effect: (el: HTMLElement) => void) => document.querySelectorAll<HTMLElement>(`[data-${name}]`).forEach((el) => {
    if (complete && el.getBoundingClientRect().top < innerHeight) gsap.set(el, { opacity: 1 });
    else effect(el);
  });
  each('text', text);
  each('show', show);
  document.querySelectorAll('[data-alive]').forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 85%', end: 'bottom top', toggleClass: 'is-on' }));
}
