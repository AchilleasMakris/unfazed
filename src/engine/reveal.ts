// What moves while the page scrolls, as data attributes.
//
//   data-text="rise"    words come up from behind an edge, one after another
//   data-text="fade"    words go from faint to full while they scroll through the window
//   data-open           a picture comes up from below behind the curve, see curve.ts
//   data-alive          has the class is-on while it can be seen, for what keeps moving by itself
//   data-move="80"      a block travels this many pixels against the page
//
// Optional numbers: data-each (seconds between words), data-delay (seconds), data-at (how much must
// be visible, 0 to 1). Plain text and small things do not move at all.
//
// Effects that play on arrival are plain CSS (components/OnMount.tsx), so they do not wait for this.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { corner, sheet, TRAVEL } from './curve';
import { prefersReducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger, SplitText);

const number = (el: HTMLElement, key: string, fallback: number) => {
  const v = parseFloat(el.dataset[key] ?? '');
  return Number.isNaN(v) ? fallback : v;
};
const seen = (el: HTMLElement, at: number): ScrollTrigger.Vars => ({ trigger: el, start: `${number(el, 'at', at) * 100}% bottom`, once: true });
const across = (trigger: Element): ScrollTrigger.Vars => ({ trigger, start: 'top bottom', end: 'bottom top', scrub: true });

/** For words: on a sheet that is still coming up they wait until its corner no longer cuts them. */
const readable = (el: HTMLElement): ScrollTrigger.Vars => {
  const part = el.closest('main > *');
  return {
    trigger: el, once: true,
    start: () => {
      const seen = innerHeight - number(el, 'at', 0.4) * el.offsetHeight;
      const box = el.getBoundingClientRect(), high = innerWidth < 810 ? 0.7 : 0.55; // the corner of a phone is small
      if (!part?.previousElementSibling || box.left > corner(innerWidth, innerHeight)) return `top ${seen}px`;
      return `top ${Math.min(seen, innerHeight * high + box.top - part.getBoundingClientRect().top)}px`;
    },
  };
};

const effects: Record<string, (el: HTMLElement) => void | (() => void)> = {
  text(el) {
    const fade = el.dataset.text === 'fade';
    const split = SplitText.create(el, { type: 'words', mask: fade ? undefined : 'words', wordsClass: 'word', aria: 'none' }); // whole words still read normally
    gsap.set(el, { opacity: 1 });
    if (fade) {
      gsap.from(split.words, { opacity: 0.16, ease: 'none', stagger: 0.1, duration: 0.4, scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: true } });
      return;
    }
    gsap.from(split.words, {
      yPercent: 125, duration: 0.9, stagger: number(el, 'each', 0.05), delay: number(el, 'delay', 0), ease: 'soft',
      onComplete: () => split.revert(), // back to plain text
      scrollTrigger: readable(el),
    });
  },
  open(el) {
    const at = { way: 0 }, picture = el.querySelector('img');
    const draw = () => {
      el.style.clipPath = at.way < 1 ? sheet(at.way, el.offsetWidth, el.offsetHeight) : '';
      if (picture) picture.style.translate = at.way < 1 ? `0 ${((1 - at.way) * TRAVEL * 100).toFixed(2)}%` : '';
    };
    draw();
    // The browser takes a picture behind a closed curve for one that nobody can see, and would only fetch it when it opens.
    if (picture) ScrollTrigger.create({ trigger: el, start: 'top 300%', once: true, onEnter: () => { picture.loading = 'eager'; } });
    gsap.to(at, { way: 1, duration: 1.3, delay: number(el, 'delay', 0), ease: 'soft', onUpdate: draw, scrollTrigger: seen(el, 0.12) });
    return () => { at.way = 1; draw(); };
  },
  alive(el) { ScrollTrigger.create({ trigger: el, start: 'top 70%', end: 'bottom top', toggleClass: 'is-on' }); },
  move(el) {
    const by = number(el, 'move', 60);
    gsap.fromTo(el, { y: by }, { y: -by, ease: 'none', scrollTrigger: across(el.parentElement!) });
  },
};

/** `arrived`: the visitor comes back to a place they know, so what is there already does not play again. */
export function initReveals(arrived = false) {
  if (prefersReducedMotion()) return;
  const ends: (() => void)[] = [];
  for (const [name, effect] of Object.entries(effects)) {
    const once = name === 'open' || name === 'text';
    document.querySelectorAll<HTMLElement>(`[data-${name}]`).forEach((el) => {
      if (arrived && once && el.dataset.text !== 'fade' && el.getBoundingClientRect().top < innerHeight) gsap.set(el, { opacity: 1 });
      else { const end = effect(el); if (end) ends.push(end); }
    });
  }
  return () => ends.forEach((end) => end());
}
