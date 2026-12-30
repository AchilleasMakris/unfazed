// The small drawings are alive too, each with one or two quiet movements. A drawing is three shapes that lie on each other. Every point
// is moved by the same soft field, so the shapes never come apart, and what stands on the base stays on it.
import { clamp, keepAlive, read, soft } from './wind';

const { cos, exp, sin } = Math;
interface Now { t: number; wind: number }
/** `on`: how much a point is moved, 0 to 1. `by`: where to, added to dx and dy. */
interface Move { on: (x: number, y: number) => number; by: (x: number, y: number, w: number, now: Now) => void }

let dx = 0, dy = 0;
const bell = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => { const v = exp(-(((x - cx) / rx) ** 2) - (((y - cy) / ry) ** 2)); return v < 0.02 ? 0 : v; };
/** In, a moment, out, and a longer moment. */
const breath = (t: number, pace: number) => { const v = sin(t * pace); return v > 0 ? v ** 0.8 : -((-v) ** 1.3) * 0.6; };
/** A short movement once in `every` seconds, 0 for the rest of the time. */
const nowAndThen = (t: number, every: number, lasts: number, from = 0) => { const at = (t + from) % every; return at < lasts ? sin((at / lasts) * Math.PI) ** 2 : 0; };

/** Hair and cloth: a wave that runs away from where it is held, `x` being the way it goes. */
const hair = (on: Move['on'], size: number, long = 1): Move => ({ on, by(x, y, w, { t, wind }) {
  const a = t * 1.5 - (x * 0.0118 - y * 0.0045) * long, b = t * 2.5 - (x * 0.02 + y * 0.007) * long, gust = 1 + wind * 1.1;
  dy += w * size * (gust * (sin(a) + sin(b) * 0.36) - wind * 0.5);
  dx += w * size * (cos(a * 0.9) * 0.34 * gust + wind * 0.6);
} });
/** Up and down with the breath. */
const lift = (on: Move['on'], size: number, pace: number, late = 0): Move => ({ on, by(_, __, w, { t }) { dy -= w * size * breath(t - late, pace); } });
/** Around a point. */
const turn = (on: Move['on'], cx: number, cy: number, angle: (now: Now) => number): Move => ({ on, by(x, y, w, now) {
  const a = angle(now) * w, c = cos(a) - 1, s = sin(a);
  dx += (x - cx) * c - (y - cy) * s;
  dy += (x - cx) * s + (y - cy) * c;
} });

/** The sheets in the wind: which one a point belongs to, and what they turn around. */
const SHEETS = [[412, 250], [660, 205], [950, 190], [726, 365]] as const;
function sheet(x: number, y: number) {
  if (x < 270 || y > 290 + (x - 160) * 0.55) return -1;
  if (x < 419 || (x < 545 && y > 167 + (x - 419) * 1.25)) return 0;
  if (x > 575 && x < 875 && y > (x < 737 ? 367 - (x - 584) * 0.686 : 262 + (x - 737) * 0.336)) return 3;
  return x > 806 && (y > 212 || x > 816) ? 2 : 1;
}

/** Where the two horses in front begin, so that only the hair above them is in the wind. */
const NECKS = [[520, 262], [665, 308], [743, 376], [879, 424], [957, 492], [1044, 580], [1240, 780]] as const;
const neckAt = (x: number) => {
  const i = NECKS.findIndex(([at]) => at > x);
  if (i < 1) return i ? 9999 : NECKS[0][1];
  const [a, b] = NECKS[i - 1], [c, d] = NECKS[i];
  return b + ((x - a) / (c - a)) * (d - b);
};

const LIVES: Record<string, Move[]> = {
  horses: [
    hair((x, y) => soft(560, 960, x) * soft(4, 90, neckAt(x) - y), 19),
    hair((x, y) => soft(1060, 1210, x) * soft(40, 0, y - 650 - (x - 1106) * 0.2) * soft(560, 600, y), 9),
    lift((x, y) => bell(x, y, 240, 360, 150, 240), 3.5, 0.9),
    lift((x, y) => bell(x, y, 450, 480, 110, 170), 3, 0.9, 0.9),
    lift((x, y) => bell(x, y, 690, 580, 110, 150), 3, 0.9, 1.7),
  ],
  front: [
    hair((x, y) => soft(708, 960, x) * (y > 600 ? soft(6, 110, x - 727 - (y - 634) * 0.41) : 1), 21),
    hair((x, y) => soft(440, 378, x) * soft(150, 230, y) * soft(420, 370, y), 6),
    lift((x, y) => soft(700, 480, y) * soft(760, 700, x), 3, 0.85),
    { on: (x, y) => bell(x, y, 529, 626, 34, 34) - bell(x, y, 629, 626, 34, 34), by(_, __, w, { t }) { dx -= w * 3 * breath(t, 0.85); } }, // the nostrils
  ],
  asleep: [
    lift((x, y) => bell(x, y, 780, 470, 270, 190) * soft(650, 540, y), 8, 0.72),
    lift((x, y) => bell(x, y, 250, 470, 150, 130) * soft(690, 600, y), 2.5, 0.72, 0.5),
    { on: (x, y) => soft(1130, 1300, x) * soft(560, 640, y), by(_, __, w, { t }) { dy -= w * 16 * nowAndThen(t, 9, 1.6, 4); } },
  ],
  cat: [
    lift((x, y) => bell(x, y, 690, 320, 230, 170) * soft(480, 390, y) * soft(915, 830, x), 8, 0.95),
    { on: (x, y) => soft(810, 1030, x) * soft(20, 80, y - 604 + (x - 721) * 0.2815), by(x, _, w, { t, wind }) { dy -= w * (13 + 13 * sin(t * 0.8 - x * 0.006) + 34 * (nowAndThen(t, 11, 1.3, 6) + wind * 0.4)); dx -= w * 6 * sin(t * 0.8); } },
    turn((x, y) => (x > 335 && x < 455 ? soft(306, 236, y) : 0), 392, 306, ({ t }) => 0.16 * (nowAndThen(t, 7, 0.32, 3) + nowAndThen(t, 7, 0.32, 2.6))),
  ],
  stork: [
    turn((x, y) => (x < 258 ? 1 : soft(430, 240, y)), 370, 400, ({ t, wind }) => 0.018 * sin(t * 0.8) + 0.05 * nowAndThen(t, 10, 2.4, 5) + wind * 0.02),
    lift((x, y) => bell(x, y, 470, 470, 150, 90) * soft(258, 300, x) * soft(620, 520, y), 5, 0.85),
    hair((x, y) => soft(610, 740, x) * soft(600, 740, y), 6),
    { on: (x, y) => ((x - 329) ** 2 + (y - 176) ** 2 < 340 ? 1 : 0), by(_, y, w, { t }) { dy += w * (179 - y) * 0.9 * (nowAndThen(t, 5.3, 0.2, 2) + nowAndThen(t, 13, 0.2, 8.7) * 0.9); } }, // it blinks
  ],
  wheat: [{ on: (_, y) => clamp((840 - y) / 720) ** 1.7, by(x, y, w, { t, wind }) {
    const lean = (sin(t * 0.95 - x * 0.0042) * 22 + sin(t * 1.9 - x * 0.011) * 6) * (1 + wind * 0.6) + wind * 34;
    dx += w * lean;
    dy += w * (lean * 0.22 + sin(t * 3.4 - x * 0.03 - y * 0.02) * 2 * w);
  } }],
  drawing: [
    ...SHEETS.map(([cx, cy], i): Move => ({ on: (x, y) => (sheet(x, y) === i ? 1 : 0), by(x, y, _, { t, wind }) {
      const at = t * 0.75 + i * 1.9, a = (sin(at * 1.13) * 0.055 + wind * 0.05), c = cos(a) - 1, s = sin(a), X = x - cx, Y = y - cy;
      dx += X * c - Y * s + sin(at * 0.7) * 9 + wind * 26;
      dy += X * s + Y * c + sin(at) * 13 - wind * 14 + sin(t * 1.6 - X * 0.018 + i) * 4;
    } })),
    { on: (x, y) => (sheet(x, y) < 0 ? soft(40, 520, x) : 0), by(_, __, w, { t }) { dx += w * 3 * sin(t * 1.3); dy += w * 5 * sin(t * 1.7); } }, // the hand goes on drawing
  ],
  building: [hair((x, y) => soft(430, 930, x) * soft(250, 190, y), 20, 0.9)],
  candle: [
    { on: (x, y) => (x > 285 && x < 377 && y < 430 ? clamp((432 - y) / 220) ** 1.4 : 0), by(_, __, w, { t, wind }) {
      dx += w * ((sin(t * 2.1) * 8 + sin(t * 5.3) * 3.5 + sin(t * 9.1) * 1.5) * (1 + wind * 0.5) + wind * 34);
      dy += w * (sin(t * 3.7) * 8 + sin(t * 7.9) * 3 + wind * 26);
    } },
    { on: (x, y) => (x < 285 && !(y > 425 && x > 230) ? soft(250, 40, x) : x > 377 && !(y > 425 && x < 434) ? soft(420, 660, x) : 0) * soft(770, 730, y), by(x, y, w, { t, wind }) {
      dy += w * (sin(x * 0.0085 - t * 1.05 + y * 0.004) * 13 + sin(x * 0.019 - t * 1.8) * 4) * (1 + wind * 0.7);
    } },
  ],
};

/** Brings a small drawing to life and gives back what ends it. */
export function still(svg: SVGSVGElement, name: string) {
  const moves = LIVES[name] ?? [];
  // What never moves is written once. The rest: the letter, then a point and how much each movement does to it.
  const shapes = [...svg.querySelectorAll('path')].map(read).map(({ path, commands, points }) => {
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
  const now: Now = { t: 0, wind: 0 };
  return keepAlive(svg, (dt, wind, alive) => {
    now.t += dt * (1 + wind * 0.9);
    now.wind = wind;
    for (const { path, pieces } of shapes) {
      let d = '';
      for (const piece of pieces) {
        if (typeof piece === 'string') { d += piece; continue; }
        for (const p of piece) {
          dx = dy = 0;
          for (let i = 0; i < moves.length; i++) if (p[i + 2]) moves[i].by(p[0], p[1], p[i + 2], now);
          d += `${((p[0] + dx * alive) * 10 | 0) / 10} ${((p[1] + dy * alive) * 10 | 0) / 10} `;
        }
      }
      path.setAttribute('d', d);
    }
  });
}
