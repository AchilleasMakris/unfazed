// The one movement of this website. Whatever comes next comes up from below, as a sheet with a large
// round corner at the top left, over what was there. The corner gets smaller on the way and is gone
// when the sheet has arrived. Sections, websites, pictures and whole pages all use these numbers.

/** The corner of a sheet that is still below the edge, for a box of this size. */
export const corner = (w: number, h: number) => Math.min(w, h) * 0.6;

/** The clip of a sheet that has come up `way` (0 to 1) into a box of this size. */
export function sheet(way: number, w: number, h: number) {
  if (way >= 1) return 'none';
  const left = 1 - Math.max(0, way), r = corner(w, h);
  return `inset(${(left * h).toFixed(1)}px 0px ${(-left * r).toFixed(1)}px 0px round ${(left * r).toFixed(1)}px 0px 0px 0px)`; // longer below, or the browser would shrink the corner of a low strip
}

/** What is on a sheet travels this part of the way with it, so it does not rush through the window. */
export const TRAVEL = 0.3;

/** A page change, in seconds, and its ease as CSS writes it. In GSAP the same curve is called `turn`, see env.ts. */
export const TURN = 1;
export const TURN_EASE = 'cubic-bezier(0.7, 0, 0.15, 1)';
