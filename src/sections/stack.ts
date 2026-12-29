import { gsap } from 'gsap';

const CLOSED = 'inset(100% 0% 0% 0%)', OPEN = 'inset(0% 0% 0% 0%)';

/**
 * Pictures that lie on top of each other. The one that is asked for opens over the others. When it is
 * still lying further down, the ones above it close again instead, so nothing is ever cut in.
 */
export function pictureStack(first: HTMLElement) {
  let pile = [first];
  const move = (el: HTMLElement, clipPath: string, done?: () => void) => gsap.to(el, { clipPath, duration: 0.8, ease: 'soft', overwrite: true, onComplete: done });
  const drop = (gone: HTMLElement[]) => { pile = pile.filter((el) => !gone.includes(el)); gsap.set(gone, { clipPath: CLOSED, zIndex: 0 }); };
  gsap.set(first, { clipPath: OPEN, zIndex: 1 });
  return {
    show(el: HTMLElement) {
      const at = pile.indexOf(el);
      if (at < 0) {
        gsap.set(el, { clipPath: CLOSED, zIndex: pile.length + 1 });
        pile.push(el);
      } else pile.slice(at + 1).forEach((above) => move(above, CLOSED, () => drop([above])));
      move(el, OPEN, () => { drop(pile.slice(0, pile.indexOf(el))); gsap.set(el, { zIndex: 1 }); });
    },
    clear() { gsap.killTweensOf(pile); gsap.set(pile, { clearProps: 'clipPath,zIndex' }); },
  };
}
