import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);
CustomEase.create('bend', 'M0,0 C0.7,0 0.15,1 1,1');

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isTouch = () => matchMedia('(hover: none), (pointer: coarse)').matches;
export const isMobile = () => matchMedia('(max-width: 767px)').matches;

/** The easing vocabulary. Use these names, never a one-off curve. */
export const ease = {
  bend: 'bend', // big moves: frames, transitions, the corner repainting
  out: 'expo.out', // entrances
  soft: 'power3.out', // small interface feedback
} as const;
