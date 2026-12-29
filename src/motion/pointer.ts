// Where a whole website is one link, a tile like the one in our buttons follows the pointer and says
// that it opens. Its sharp corner points at the pointer, which stays as it is. On a touch screen and
// with reduced motion it is not there.
import { gsap } from 'gsap';
import { canHover, follower, prefersReducedMotion } from '@/engine';

const SPRING = { stiffness: 260, damping: 30 };

export function setupPointer() {
  const tile = document.getElementById('pointer');
  if (!tile || !canHover() || prefersReducedMotion()) return;
  let at: { x: number; y: number } | undefined, scrolled = scrollY, on = false, x = follower(0, SPRING), y = follower(0, SPRING);

  const show = (now: boolean) => {
    if (now === on || !at) return;
    on = now;
    if (on) { x = follower(at.x, SPRING); y = follower(at.y, SPRING); }
    tile.classList.toggle('is-on', on);
  };
  /** Also while the page moves below a pointer that rests. */
  const look = () => {
    const below = at && document.elementFromPoint(at.x, at.y);
    show(!!below?.closest('[data-follow]') && !below.closest('.window__plate, button'));
  };
  addEventListener('pointermove', (e) => {
    at = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : undefined;
    if (at) look(); else tile.classList.toggle('is-on', on = false);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { show(false); at = undefined; });
  document.addEventListener('unfazed:navigate', () => { show(false); at = undefined; }); // until the pointer moves again

  gsap.ticker.add((_, delta) => {
    if (at && scrollY !== scrolled && gsap.ticker.frame % 4 === 0) { scrolled = scrollY; look(); }
    if (!on || !at) return;
    tile.style.transform = `translate3d(${x.step(at.x, delta / 1000).toFixed(1)}px, ${y.step(at.y, delta / 1000).toFixed(1)}px, 0)`;
  });
}
