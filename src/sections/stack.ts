import { gsap } from 'gsap';
import { sheet } from '@/engine/curve';

/**
 * Pictures that lie on top of each other. The one that is asked for comes up over the others behind the
 * curve. When it is still lying further down, the ones above it go down again instead, so nothing is
 * ever cut in.
 */
export function pictureStack(first: HTMLElement) {
  let pile = [first];
  const ways = new Map([[first, { way: 1 }]]);
  const place = (el: HTMLElement, zIndex: number, way: number) => { ways.set(el, { way }); gsap.set(el, { zIndex, clipPath: sheet(way, el.offsetWidth, el.offsetHeight) }); };
  const move = (el: HTMLElement, way: number, done?: () => void) => {
    const at = ways.get(el)!, w = el.offsetWidth, h = el.offsetHeight;
    gsap.to(at, { way, duration: 0.8, ease: 'soft', overwrite: true, onUpdate: () => { el.style.clipPath = sheet(at.way, w, h); }, onComplete: done });
  };
  const drop = (gone: HTMLElement[]) => { pile = pile.filter((el) => !gone.includes(el)); gone.forEach((el) => place(el, 0, 0)); };
  place(first, 1, 1);
  return {
    show(el: HTMLElement) {
      const at = pile.indexOf(el);
      if (at < 0) {
        place(el, pile.length + 1, 0);
        pile.push(el);
      } else pile.slice(at + 1).forEach((above) => move(above, 0, () => drop([above])));
      move(el, 1, () => { drop(pile.slice(0, pile.indexOf(el))); gsap.set(el, { zIndex: 1 }); });
    },
    clear() { ways.forEach((at, el) => { gsap.killTweensOf(at); gsap.set(el, { clearProps: 'clipPath,zIndex' }); }); },
  };
}
