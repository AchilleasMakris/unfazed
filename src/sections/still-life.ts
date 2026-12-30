// The quiet drawings: horses, a cat, wheat. Each has one or two small movements.
import { clamp, keepAlive, soft } from './wind';
import { bell, bend, breath, flick, hair, lift, once, to, type Move, type Now } from './bend';

const { sin } = Math;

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
    lift((x, y) => bell(x, y, 240, 360, 150, 240), 5, 7),
    lift((x, y) => bell(x, y, 450, 480, 110, 170), 4.5, 7, 1),
    lift((x, y) => bell(x, y, 690, 580, 110, 150), 4.5, 7, 1.9),
  ],
  front: [
    hair((x, y) => soft(708, 960, x) * (y > 600 ? soft(6, 110, x - 727 - (y - 634) * 0.41) : 1), 21),
    hair((x, y) => soft(440, 378, x) * soft(150, 230, y) * soft(420, 370, y), 6),
    lift((x, y) => soft(700, 480, y) * soft(760, 700, x), 5, 7.4),
    { on: (x, y) => bell(x, y, 529, 626, 34, 34) - bell(x, y, 629, 626, 34, 34), by(_, __, w, { t }) { to.x -= w * 4 * breath(t, 7.4); } }, // the nostrils
  ],
  asleep: [
    { on: (x, y) => soft(650, 390, y) * bell(x, 0, 735, 0, 235, 1), by(x, _, w, { t }) { const b = breath(t, 6); to.x += w * b * (x - 735) * 0.01; to.y -= w * b * 8; } }, // the ribs
    { on: (x) => soft(330, 140, x), by(_, __, w, { t }) { to.y += w * breath(t + 5.2, 6) * 2.6; } },
    { on: (x, y) => (y > 470 ? soft(1130, 1320, x) : 0), by(x, _, w, { t, wind }) { to.y += w * sin(t * 1.1 - x * 0.018) * 3.6 * (1 + wind); } },
    { on: (x, y) => soft(440, 350, y) * bell(x, 0, 560, 0, 190, 1), by(x, _, w, { t, wind }) { to.x += w * sin(t * 1.2 - x * 0.02) * 1.3 * (1 + wind); to.y += w * sin(t * 1.5 - x * 0.024) * 1.5 * (1 + wind * 1.5); } },
    { on: (x, y) => soft(400, 368, y) * (bell(x, 0, 243, 0, 24, 1) + bell(x, 0, 190, 0, 20, 1) * 0.6), by(_, __, w, { t }) { to.x += w * flick(once(t, 13, 6, 0.7)) * 6; } },
  ],
  cat: [
    { on: (x, y) => soft(470, 240, y) * bell(x, 0, 740, 0, 215, 1) * clamp((930 - x) / 120), by(x, _, w, { t }) { const b = breath(t, 4.6); to.x += w * b * (x - 740) * 0.012; to.y -= w * b * 8.5; } },
    { on: (x, y) => (y < 430 ? soft(352, 267, x) : 0), by(_, __, w, { t }) { const e = flick(once(t, 11, 3, 0.7)); to.x += w * e * 5; to.y += w * e * 6; } },
    { on: (x, y) => soft(302, 217, y) * bell(x, 0, 477, 0, 36, 1), by(_, __, w, { t }) { to.x += w * flick(once(t, 11, 7.4, 0.6)) * 7; } },
    { on: (x, y) => (y > 590 && x > 840 ? soft(850, 1110, x) : 0), by(x, _, w, { t, wind }) { const curl = soft(-1, 1, sin(t * 0.55)); to.x -= w * curl * 6; to.y -= w * (curl * 20 - 6 + sin(t * 1.6 - x * 0.01) * 2.5 * (1 + wind)); } },
  ],
  wheat: [{ on: (_, y) => clamp((840 - y) / 720) ** 1.7, by(x, y, w, { t, wind }) {
    const lean = (sin(t * 0.95 - x * 0.0042) * 22 + sin(t * 1.9 - x * 0.011) * 6) * (1 + wind * 0.6) + wind * 34;
    to.x += w * lean;
    to.y += w * (lean * 0.22 + sin(t * 3.4 - x * 0.03 - y * 0.02) * 2 * w);
  } }],
};

/** Brings a quiet drawing to life and gives back what ends it. */
export function still(svg: SVGSVGElement, name: string) {
  const draw = bend(svg.querySelectorAll('path'), LIVES[name] ?? []), now: Now = { t: 0, wind: 0 };
  return keepAlive(svg, (dt, wind, alive) => {
    now.t += dt * (1 + wind * 0.9);
    now.wind = wind;
    draw(now, alive);
  });
}
