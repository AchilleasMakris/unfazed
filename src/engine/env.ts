import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);
CustomEase.create('bend', 'M0,0 C0.7,0 0.15,1 1,1'); // the page transition
CustomEase.create('soft', 'M0,0 C0.22,1 0.36,1 1,1'); // the Framer tween curve
CustomEase.create('run', 'M0,0 C0.45,0.05 0.4,0.95 1,1'); // light in the hero lanes

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const canHover = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

/** A Framer spring (duration and bounce) as an ease: it lands within 0.1% at the end. */
export function spring(bounce = 0) {
  const z = 1 - bounce;
  if (z >= 1) return (t: number) => (t >= 1 ? 1 : 1 - (1 + 9.2334 * t) * Math.exp(-9.2334 * t));
  const s = Math.sqrt(1 - z * z);
  const w = -Math.log((0.001 * s) / z) / z;
  return (t: number) => (t >= 1 ? 1 : 1 - Math.exp(-z * w * t) * (Math.cos(w * s * t) + (z / s) * Math.sin(w * s * t)));
}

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
