// The one effect of the site: what has `data-rise` comes up a little as it scrolls into view, once.
// The opening of the first page is CSS (components/OnMount.tsx) and does not wait for this.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger);

const there = (all: Element[]) => { if (all.length) gsap.set(all, { opacity: 1 }); };

/** `complete`: the page came up on the sheet of a page change, or it comes back. What can be seen already is there and does not play. */
export function initReveals(complete = false) {
  if (prefersReducedMotion()) return;
  const all = [...document.querySelectorAll('[data-rise]')];
  const seen = complete ? all.filter((el) => el.getBoundingClientRect().top < innerHeight) : [];
  there(seen);
  const rest = all.filter((el) => !seen.includes(el));
  if (!rest.length) return;
  ScrollTrigger.batch(rest, {
    start: 'top 94%', once: true,
    onEnter: (group) => {
      // After a jump down the page, what was passed is simply there, and holds up nothing that can be seen.
      const now = group.filter((el) => el.getBoundingClientRect().bottom > 0);
      there(group.filter((el) => !now.includes(el)));
      if (now.length) gsap.fromTo(now, { opacity: 0, y: '1.75rem' }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, ease: 'soft', clearProps: 'transform' });
    },
  });
}
