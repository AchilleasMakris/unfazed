// Page transition: the symbol sweeps across the window. Leaving, it closes from the top left with
// the corner in front. Arriving, the same bend opens a hole and the lanes trail behind it.
import { gsap } from 'gsap';
import { setTransition } from '@/engine';

/** Rounded top-left box: everything closer to the origin than a bend whose far corner is (x, y). */
function bendPath(x: number, y: number, radius: number) {
  if (x <= 0 || y <= 0) return '';
  const r = Math.max(0, Math.min(radius, x, y));
  return `M0 0H${x}V${y - r}A${r} ${r} 0 0 1 ${x - r} ${y}H0Z`;
}

export function setupCurtain() {
  const root = document.getElementById('curtain');
  if (!root) return;
  const [corner, lane, night] = [...root.querySelectorAll('path')];

  const size = () => ({ w: innerWidth, h: innerHeight, r: Math.min(innerWidth, innerHeight) * 0.62 });
  const region = (k: number) => { const { w, h, r } = size(); return bendPath(w * k, h * k, r); };
  // Past this point the round corner has cleared the window.
  const END = 1.7;

  const close = (k: number) => {
    corner.setAttribute('d', region(k));
    lane.setAttribute('d', region(k - 0.16));
    night.setAttribute('d', region(k - 0.3));
  };
  const open = (k: number) => {
    const { w, h } = size();
    const full = `M0 0H${w}V${h}H0Z`;
    corner.setAttribute('d', full + region(k - 0.3));
    lane.setAttribute('d', full + region(k - 0.14));
    night.setAttribute('d', full + region(k));
  };

  setTransition({
    leave: () => {
      const s = { k: 0 };
      close(0);
      return gsap.timeline().set(root, { autoAlpha: 1 })
        .to(s, { k: END + 0.3, duration: 0.95, ease: 'bend', onUpdate: () => close(s.k) })
        .tweenTo(0.5); // the window is covered here, the rest would only be waiting
    },
    enter: () => {
      const s = { k: 0 };
      open(0);
      return gsap.timeline()
        .to(s, { k: END + 0.3, duration: 1.1, ease: 'bend', onUpdate: () => open(s.k) })
        .set(root, { autoAlpha: 0 })
        .time(0.2); // the hole is still tiny until here
    },
  });
}
