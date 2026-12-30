import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);
CustomEase.create('turn', 'M0,0 C0.5,0.05 0.1,1 1,1'); // a page change, see turn.ts
CustomEase.create('soft', 'M0,0 C0.22,1 0.36,1 1,1'); // everything else
CustomEase.create('run', 'M0,0 C0.45,0.05 0.4,0.95 1,1'); // the light in the symbol, see sections/Lanes.tsx

/** Hold still: the visitor asked for that, or the browser is too old. The same test runs before the first paint, in app/RootShell.tsx. */
export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !CSS.supports('height', '100lvh');
/** Safari 14 and 15.0 to 15.3 have no `:focus-visible`, and an unknown selector is an error. */
export const focusRing = () => (CSS.supports('selector(:focus-visible)') ? ':focus-visible' : ':focus');
export const canHover = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
