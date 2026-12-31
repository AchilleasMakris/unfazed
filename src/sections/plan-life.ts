// How the drawings of the services move once they are built. Each has one small habit of its own, and the wind is the same for all.
import { clamp, keepAlive, soft } from './wind';
import { bell, bend, breath, flick, hair, lift, once, to, type Move, type Now } from './bend';

const { cos, hypot, PI, sin } = Math;

/** Shuts an eye: its points come together on the line through its middle. */
const blink = (cx: number, cy: number, r: number, every: number, at: number): Move => ({
  on: (x, y) => soft(r * 1.35, r, hypot(x - cx, y - cy)),
  by(_, y, w, { t }) { to.y += w * (cy - y) * 0.9 * sin(once(t, every, at, 0.32) * PI); },
});
/** Turns what hangs or stands on a point. `angle`: how far, now. */
const turn = (cx: number, cy: number, on: Move['on'], angle: (now: Now) => number): Move => ({ on, by(x, y, w, now) {
  const a = angle(now) * w, u = x - cx, v = y - cy;
  to.x += u * (cos(a) - 1) - v * sin(a);
  to.y += u * sin(a) + v * (cos(a) - 1);
} });

/** The keys under the arms, in the order in which they are pressed. */
const KEYS = [[218, 340], [871, 540], [367, 812], [831, 340], [153, 540], [657, 812], [210, 710], [815, 710]] as const;

/** Three birds that do not touch: which one a point belongs to. */
const birdAt = (x: number, y: number) => (y > 655 && x < 500 ? 2 : y < 500 && x > 500 ? 0 : 1);
/** How far a point of a wing is from the back of its bird: up is more than 0, down is less. */
const WING = [
  (x: number, y: number) => Math.max(0, 390 - y) * soft(832, 800, x),
  (x: number, y: number) => (x < 530 && y < 540 ? 540 - y : -Math.max(0, y - 595) * soft(462, 490, x)),
  (x: number, y: number) => -Math.max(0, y - 715) * soft(172, 205, x),
] as const;
const beat = (t: number, i: number) => (1 - cos(t * 2.1 - i * 0.9)) / 2;

/** The upper edge of the twig that the butterfly sits on. */
const twig = (x: number) => 690 - (x - 143) * 0.29;
const neck = (x: number) => (x < 828 ? 204 + (x - 506) * 0.885 : 489 + (x - 828) * 0.62);

const LIVES: Record<string, Move[]> = {
  horse: [
    hair((x, y) => soft(480, 860, x) * soft(4, 95, neck(x) - y), 15),
    lift((x, y) => bell(x, y, 330, 400, 190, 260), 4.5, 7),
    blink(362, 358, 26, 9, 3),
  ],
  octopus: [
    ...KEYS.map(([cx, cy], i): Move => ({ on: (x, y) => soft(105, 72, hypot(x - cx, (y - cy) * 1.25)), by(_, __, w, { t }) { to.y += w * 13 * sin(once(t, 6.4, 0.6 + i * 0.7, 0.62) * PI); } })),
    { on: (x, y) => soft(130, 300, hypot(x - 530, y - 500)) * (y < 330 && x > 400 && x < 700 ? 0 : 1) * KEYS.reduce((k, [cx, cy]) => k * soft(60, 125, hypot(x - cx, y - cy)), 1), by(x, y, w, { t, wind }) {
      to.x += w * sin(t * 1.3 + y * 0.013) * 6 * (1 + wind);
      to.y += w * sin(t * 1.1 + x * 0.012) * 7 * (1 + wind);
    } },
    { on: (x, y) => soft(400, 300, y) * soft(400, 430, x) * soft(715, 690, x), by(x, y, w, { t }) { const b = breath(t, 5.2); to.x += w * b * (x - 555) * 0.035; to.y -= w * b * (400 - y) * 0.035; } },
    blink(550, 400, 26, 8.3, 4), blink(418, 390, 20, 8.3, 4),
  ],
  amphora: [{ on: (x, y) => soft(60, 480, hypot(x - 400, y - 335)) * (y < 285 + (x - 305) * 0.36 ? 1 : soft(518, 550, x)), by(x, y, w, { t, wind }) {
    const lean = (sin(t * 1.1 - x * 0.006) * 15 + sin(t * 2.3 - x * 0.013 + y * 0.004) * 6) * (1 + wind * 0.7) + wind * 26;
    to.x += w * lean;
    to.y += w * (sin(t * 1.6 - x * 0.011) * 13 * (1 + wind) + lean * 0.2);
  } }],
  butterfly: [
    { on: (x, y) => soft(40, 230, hypot(x - 515, y - 455)) * soft(556, 540, x) * soft(12, 60, twig(x) - y) * (y > 515 ? soft(440, 385, x) : 1), by(x, y, w, { t, wind }) {
      const shut = breath(t, 3.8) * (1 + wind * 0.4);
      to.x += w * (515 - x) * 0.3 * shut;
      to.y += w * (y - 455) * 0.05 * shut;
    } },
    { on: (x, y) => soft(566, 680, x) * soft(420, 395, y), by(_, __, w, { t, wind }) { to.x += w * sin(t * 1.7) * 7 * (1 + wind); to.y += w * sin(t * 2.3) * 6 * (1 + wind); } },
    turn(718, 540, (x, y) => soft(536, 580, y) * soft(556, 568, x) * soft(12, 40, y - twig(x)), ({ t, wind }) => sin(t * 1.25) * 0.05 * (1 + wind * 1.4)),
  ],
  storks: [
    { on: (x, y) => WING[birdAt(x, y)](x, y), by(x, y, w, { t, wind }) { to.y += w * 0.34 * beat(t * (1 + wind * 0.1), birdAt(x, y)); to.x -= Math.abs(w) * 0.06 * beat(t, birdAt(x, y)); } },
    { on: () => 1, by(x, y, w, { t }) { const i = birdAt(x, y); to.y += w * (beat(t - 0.35, i) - 0.5) * -9; to.x += w * sin(t * 0.6 + i * 1.7) * 5; } },
  ],
  peacock: [
    hair((x, y) => soft(540, 900, x) * soft(470, 520, y), 17),
    hair((x, y) => soft(258, 430, x) * soft(325, 300, y), 9),
    lift((x, y) => bell(x, y, 330, 480, 170, 170) * soft(660, 560, y), 6, 5.6),
    { on: (x, y) => soft(400, 260, y) * soft(300, 270, x), by(_, __, w, { t }) { const n = breath(t, 7.5); to.x -= w * n * 6; to.y += w * n * 5; } },
    blink(218, 263, 13, 7, 4.4),
  ],
  owl: [
    blink(440, 315, 62, 6.5, 2.2), blink(583, 315, 62, 6.5, 2.2),
    turn(512, 430, (_, y) => soft(462, 360, y), ({ t }) => 0.1 * (breath(t, 9) - breath(t - 4.5, 9))),
    lift((x, y) => bell(x, y, 512, 590, 190, 150) * soft(745, 690, y), 7, 4.8),
    { on: (x, y) => soft(800, 910, y) * soft(400, 440, x) * soft(705, 660, x), by(_, y, w, { t, wind }) { to.x += w * sin(t * 1.2 - y * 0.01) * 10 * (1 + wind); } },
    { on: (x, y) => soft(690, 755, x) * soft(690, 660, y) * soft(420, 470, y), by(_, y, w, { t, wind }) { to.x += w * sin(t * 1.8 - y * 0.02) * 6 * (1 + wind); } },
  ],
  stork: [
    { on: (x, y) => soft(560, 210, y) * soft(560, 480, x), by(_, __, w, { t }) { const n = breath(t, 6.5); to.x -= w * n * 9; to.y += w * n * 7; } },
    { on: (x, y) => bell(x, y, 150, 370, 90, 90), by(_, y, w, { t, wind }) { to.x += w * (y - 290) * 0.07 * sin(t * 1.9) * (1 + wind); } },
    lift((x, y) => bell(x, y, 520, 570, 190, 170) * soft(760, 690, y), 6, 5),
    { on: (x, y) => soft(650, 775, x) * soft(560, 620, y) * soft(860, 800, y), by(_, __, w, { t }) { to.y += w * flick(once(t, 8, 3, 0.9)) * 9; } },
  ],
};

/** Brings a built drawing to life and gives back what ends it. The frame around it stands still. */
export function live(svg: SVGSVGElement, name: string) {
  const inner = svg.querySelector('svg')!, now: Now = { t: 0, wind: 0 };
  if (name !== 'horse') inner.style.overflow = 'visible'; // the horse is cut by its frame, the others have air around them
  const draw = bend(inner.querySelectorAll<SVGPathElement>('path[d]'), LIVES[name] ?? []);
  return keepAlive(svg, (dt, wind, alive) => {
    now.t += dt * (1 + wind * 0.6);
    now.wind = clamp(wind);
    draw(now, alive);
  });
}
