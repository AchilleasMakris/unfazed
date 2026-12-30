// How a drawing bends. It is made of shapes that lie on each other, and every point of them is moved by the same soft fields,
// so the shapes never come apart and what stands on the base stays on it.
import { read } from './wind';

const { cos, exp, max, min, round, sin } = Math;
export interface Now { t: number; wind: number }
/** `on`: how much a point is moved, 0 to 1. `by`: where to, added to `to`. */
export interface Move { on: (x: number, y: number) => number; by: (x: number, y: number, w: number, now: Now) => void }
export const to = { x: 0, y: 0 };

export const bell = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => { const v = exp(-(((x - cx) / rx) ** 2) - (((y - cy) / ry) ** 2)); return v < 0.02 ? 0 : v; };
const ease = (v: number) => { const k = max(0, min(1, v)); return k * k * (3 - 2 * k); };
/** Once in `every` seconds: in, a little longer out, then a rest. 0 to 1. */
export const breath = (t: number, every: number) => { const c = (((t % every) + every) % every) / every; return c < 0.38 ? ease(c / 0.38) : c < 0.85 ? 1 - ease((c - 0.38) / 0.47) : 0; };
/** Something quick once in `every` seconds, at `at`: how far it is, 0 to 1. */
export const once = (t: number, every: number, at: number, lasts: number) => { const c = (t % every) - at; return c > 0 && c < lasts ? c / lasts : 0; };
/** An ear that twitches. */
export const flick = (k: number) => (k ? sin(k * Math.PI * 3) * (1 - k) : 0);

/** Hair: a wave that runs away from where it is held, `x` being the way it goes. */
export const hair = (on: Move['on'], size: number): Move => ({ on, by(x, y, w, { t, wind }) {
  const a = t * 1.5 - x * 0.0118 + y * 0.0045, b = t * 2.5 - x * 0.02 - y * 0.007, gust = 1 + wind * 1.1;
  to.y += w * size * (gust * (sin(a) + sin(b) * 0.36) - wind * 0.5);
  to.x += w * size * (cos(a * 0.9) * 0.34 * gust + wind * 0.6);
} });
/** Up and down with the breath. */
export const lift = (on: Move['on'], size: number, every: number, late = 0): Move => ({ on, by(_, __, w, { t }) { to.y -= w * size * breath(t - late, every); } });

/** Gives the function that draws these shapes as they are now. `alive`: 0 is the drawing itself. What never moves is written once. */
export function bend(paths: Iterable<SVGPathElement>, moves: Move[]) {
  const shapes = [...paths].map(read).map(({ path, commands, points }) => {
    const pieces: (string | number[][])[] = [];
    let j = 0;
    for (const [letter, count] of commands) {
      const all = Array.from({ length: count }, (_, i) => { const x = points[j + i * 2], y = points[j + i * 2 + 1]; return [x, y, ...moves.map((m) => m.on(x, y))]; });
      j += count * 2;
      const fixed = letter + all.map(([x, y]) => `${x} ${y}`).join(' '), last = pieces.length - 1;
      if (all.some((p) => p.slice(2).some((w) => Math.abs(w) > 0.002))) pieces.push(letter, all);
      else if (typeof pieces[last] === 'string') pieces[last] += fixed;
      else pieces.push(fixed);
    }
    return { path, pieces };
  });
  return (now: Now, alive: number) => {
    for (const { path, pieces } of shapes) {
      let d = '';
      for (const piece of pieces) {
        if (typeof piece === 'string') { d += piece; continue; }
        for (const p of piece) {
          to.x = to.y = 0;
          for (let i = 0; i < moves.length; i++) if (p[i + 2]) moves[i].by(p[0], p[1], p[i + 2], now);
          d += `${round((p[0] + to.x * alive) * 10) / 10} ${round((p[1] + to.y * alive) * 10) / 10} `;
        }
      }
      path.setAttribute('d', d);
    }
  };
}
/** Where one point is now. */
export function placed(x: number, y: number, moves: Move[], now: Now, alive: number): [number, number] {
  to.x = to.y = 0;
  for (const m of moves) m.by(x, y, m.on(x, y), now);
  return [x + to.x * alive, y + to.y * alive];
}
