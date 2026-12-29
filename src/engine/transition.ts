// Page transitions. The adapter runs leave() while the next page loads, so a transition adds
// little or no latency. Set the look with setTransition().
import { gsap } from 'gsap';
import { prefersReducedMotion } from './env';

export type Transition = Record<'leave' | 'enter', (curtain: HTMLElement) => gsap.core.Animation>;

// Also what plays with reduced motion: a short fade.
const fade: Transition = {
  leave: (c) => gsap.fromTo(c, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }),
  enter: (c) => gsap.to(c, { autoAlpha: 0, duration: 0.2 }),
};

let look = fade;
let playing: gsap.core.Animation | undefined;

export const setTransition = (t: Transition) => { look = t; };
const curtain = () => document.getElementById('curtain') as HTMLElement;

function play(part: keyof Transition) {
  playing?.kill();
  playing = (prefersReducedMotion() ? fade : look)[part](curtain());
  return playing;
}

export const playLeave = () => play('leave');
export const playEnter = () => play('enter');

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
