// What moves while the page scrolls, as data attributes.
//
//   data-text="rise"    words come up from behind an edge, one after another
//   data-text="fade"    words go from faint to full while they scroll through the window
//   data-appear         a block comes in
//   data-open           a picture opens from the bottom right, behind the bend of the symbol
//   data-drift          a picture moves a little inside its frame
//   data-move="80"      a block travels this many pixels against the page
//   data-bend           sets --bend, a large round corner that straightens while the block comes in
//
// Optional numbers: data-y, data-for (seconds), data-each (seconds between words), data-delay
// (seconds), data-at (how much must be visible, 0 to 1).
//
// Effects that play on arrival are plain CSS (components/OnMount.tsx), so they do not wait for this.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { prefersReducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger, SplitText);

const number = (el: HTMLElement, key: string, fallback: number) => {
  const v = parseFloat(el.dataset[key] ?? '');
  return Number.isNaN(v) ? fallback : v;
};
const seen = (el: HTMLElement, at: number): ScrollTrigger.Vars => ({ trigger: el, start: `${number(el, 'at', at) * 100}% bottom`, once: true });
const across = (trigger: Element): ScrollTrigger.Vars => ({ trigger, start: 'top bottom', end: 'bottom top', scrub: true });

const effects: Record<string, (el: HTMLElement) => void> = {
  text(el) {
    const fade = el.dataset.text === 'fade';
    const split = SplitText.create(el, { type: 'words', mask: fade ? undefined : 'words', wordsClass: 'word', aria: 'none' }); // whole words still read normally
    gsap.set(el, { opacity: 1 });
    if (fade) {
      gsap.from(split.words, { opacity: 0.16, ease: 'none', stagger: 0.1, duration: 0.4, scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: true } });
      return;
    }
    gsap.from(split.words, {
      yPercent: 115, rotation: 3, transformOrigin: '0% 100%',
      duration: 1.1, stagger: number(el, 'each', 0.07), delay: number(el, 'delay', 0), ease: 'soft',
      onComplete: () => split.revert(), // back to plain text
      scrollTrigger: seen(el, 0.4),
    });
  },
  appear(el) {
    gsap.fromTo(el, { opacity: 0, y: number(el, 'y', 0) }, { opacity: 1, y: 0, duration: number(el, 'for', 1), delay: number(el, 'delay', 0), ease: 'soft', scrollTrigger: seen(el, 0.15) });
  },
  open(el) {
    gsap.fromTo(el, { clipPath: 'inset(70% 0% 0% 55% round 1200px 0px 0px 0px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', duration: 1.4, delay: number(el, 'delay', 0), ease: 'soft', clearProps: 'clipPath',
      scrollTrigger: seen(el, 0.12),
    });
  },
  drift(el) {
    gsap.fromTo(el, { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.14, ease: 'none', scrollTrigger: across(el.parentElement!) });
  },
  move(el) {
    const by = number(el, 'move', 60);
    gsap.fromTo(el, { y: by }, { y: -by, ease: 'none', scrollTrigger: across(el.parentElement!) });
  },
  bend(el) {
    gsap.fromTo(el, { '--bend': () => `${Math.round(Math.min(innerWidth, innerHeight) * 0.6)}px` }, {
      '--bend': '0px', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 10%', scrub: true, invalidateOnRefresh: true },
    });
  },
};

/** `arrived`: the visitor comes back to a place they know, so what is there already does not play again. */
export function initReveals(arrived = false) {
  if (prefersReducedMotion()) return;
  for (const [name, effect] of Object.entries(effects)) {
    const once = name === 'appear' || name === 'open' || name === 'text';
    document.querySelectorAll<HTMLElement>(`[data-${name}]`).forEach((el) => {
      if (arrived && once && el.dataset.text !== 'fade' && el.getBoundingClientRect().top < innerHeight) gsap.set(el, { opacity: 1 });
      else effect(el);
    });
  }
}
