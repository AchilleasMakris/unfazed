// A safety net for old computers. Scrolling is measured, and where the browser cannot keep up twice in a row
// the site gets lighter: the browser scrolls by itself, no shadow under the menu, no light in the symbol,
// and films wait for a click.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { endSmooth } from './scroll';

const FRAMES = 50, TOO_SLOW = 22; // milliseconds: under about 45 frames a second
const HITCH = 60; // a single long frame, while a picture arrives, counts for no more than this

export const isCalm = () => document.documentElement.classList.contains('is-calm');

export function watchSpeed() {
  const took: number[] = [];
  let slow = 0;
  const measure = (_: number, ms: number) => {
    if (!ScrollTrigger.isScrolling() || document.hidden || ms > 400) return; // a tab that slept is not slow
    took.push(Math.min(ms, HITCH));
    if (took.length < FRAMES) return;
    // The mean. A screen that misses every other frame shows 17 and 33 by turns, and the one in the middle would still be 17.
    const mean = took.reduce((sum, one) => sum + one, 0) / FRAMES;
    took.length = 0;
    slow = mean > TOO_SLOW ? slow + 1 : 0;
    if (slow < 2) return;
    gsap.ticker.remove(measure);
    document.documentElement.classList.add('is-calm');
    endSmooth();
  };
  gsap.ticker.add(measure);
}
