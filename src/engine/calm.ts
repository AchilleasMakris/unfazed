// A safety net for old computers. The first scrolls are measured, and where the browser cannot keep
// up, the site gets lighter: normal scrolling, no blur, a coarser canvas, pictures that hold still.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { endSmoothScroll } from './scroll';

const FRAMES = 50, TOO_SLOW = 27; // milliseconds: under about 37 frames a second

export const isCalm = () => document.documentElement.classList.contains('is-calm');

export function watchSpeed() {
  const took: number[] = [];
  const measure = (_: number, ms: number) => {
    if (!ScrollTrigger.isScrolling() || document.hidden || ms > 400) return; // a tab that slept is not slow
    took.push(ms);
    if (took.length < FRAMES) return;
    const middle = took.sort((a, b) => a - b)[FRAMES / 2];
    took.length = 0;
    if (middle < TOO_SLOW * 0.7) gsap.ticker.remove(measure); // quick enough, no need to look again
    if (middle < TOO_SLOW) return;
    gsap.ticker.remove(measure);
    document.documentElement.classList.add('is-calm');
    endSmoothScroll();
    ScrollTrigger.refresh(true); // once the scroll has ended
  };
  gsap.ticker.add(measure);
}
