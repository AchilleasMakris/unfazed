// Page transitions. The adapter runs leave() while the next page loads, so a transition adds
// little or no latency. Set the look with setTransition().
import { gsap } from 'gsap';
import { prefersReducedMotion } from './env';

export type Transition = {
  /** `link` is what was clicked. */
  leave: (curtain: HTMLElement, link?: HTMLElement) => gsap.core.Animation;
  enter: (curtain: HTMLElement) => gsap.core.Animation;
};

// Also what plays with reduced motion: a short fade.
const fade: Transition = {
  leave: (c) => gsap.fromTo(c, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }),
  enter: (c) => gsap.to(c, { autoAlpha: 0, duration: 0.2 }),
};

let look = fade;
let playing: gsap.core.Animation | undefined;

export const setTransition = (t: Transition) => { look = t; };
const curtain = () => document.getElementById('curtain') as HTMLElement;

const now = () => (prefersReducedMotion() ? fade : look);
function play(next: () => gsap.core.Animation) {
  playing?.kill();
  playing = next();
  return playing;
}

export const playLeave = (link?: HTMLElement) => play(() => now().leave(curtain(), link));
export const playEnter = () => play(() => now().enter(curtain()));

/** When someone already clicks on, the page opens the rest of the way quickly. */
export async function hurryEnter() {
  if (!playing?.isActive()) return;
  playing.timeScale(4);
  await playing;
}

/** Shows the page at once, whatever was playing. */
export function hideCurtain() {
  playing?.kill();
  gsap.set(curtain(), { autoAlpha: 0 });
}
