import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);
CustomEase.create('turn', 'M0,0 C0.7,0 0.15,1 1,1'); // a page change, see curve.ts
CustomEase.create('soft', 'M0,0 C0.22,1 0.36,1 1,1'); // the Framer tween curve
CustomEase.create('run', 'M0,0 C0.45,0.05 0.4,0.95 1,1'); // light in the hero lanes

gsap.registerEase('spring', (t: number) => (t >= 1 ? 1 : 1 - (1 + 9.2334 * t) * Math.exp(-9.2334 * t))); // a spring without bounce

/** Hold still: the visitor asked for that, or the browser is too old for the scenes. The same test runs before the first paint, in app/RootShell.tsx. */
export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !CSS.supports('height', '100lvh');
export const canHover = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

/** A stiffness/damping/mass spring that follows a moving target. Call the result once per frame. */
export function follower(value: number, { stiffness, damping, mass = 1 }: { stiffness: number; damping: number; mass?: number }) {
  let velocity = 0;
  const step = (target: number, dt: number) => {
    // Small fixed steps keep it stable when a frame is late.
    for (let left = Math.min(dt, 0.1); left > 0; left -= 1 / 240) {
      const h = Math.min(left, 1 / 240);
      velocity += ((stiffness * (target - value) - damping * velocity) / mass) * h;
      value += velocity * h;
    }
    if (Math.abs(target - value) < 0.001 && Math.abs(velocity) < 0.001) { value = target; velocity = 0; }
    return value;
  };
  return { step, get value() { return value; }, get resting() { return velocity === 0; } };
}
