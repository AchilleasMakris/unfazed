// The symbol in numbers, taken from the logo file. Radii are in units, measured from the centre of
// the turn: two lanes with a gap between them, then the solid corner.
export const RADII = { r1: 15.08, r2: 33.64, r3: 41.76, r4: 60.32, corner: 68.44 } as const;

/** Rounded top-left box: everything closer to the origin than a bend whose far corner is (x, y). */
export function bendPath(x: number, y: number, radius: number) {
  if (x <= 0 || y <= 0) return '';
  const r = Math.max(0, Math.min(radius, x, y));
  return `M0 0H${x}V${y - r}A${r} ${r} 0 0 1 ${x - r} ${y}H0Z`;
}

/**
 * Position on a path that comes in level from the left, turns a quarter circle and leaves straight
 * up. `l` is the distance along it, with 0 at the middle of the turn.
 */
export function pointOnBend(l: number, cx: number, cy: number, radius: number) {
  const half = (radius * Math.PI) / 4;
  if (l < -half) return { x: cx + l + half, y: cy + radius };
  if (l > half) return { x: cx + radius, y: cy - (l - half) };
  const a = Math.PI / 4 + l / radius; // 0 = straight down, PI/2 = straight right
  return { x: cx + Math.sin(a) * radius, y: cy + Math.cos(a) * radius };
}
