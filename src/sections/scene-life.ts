// The drawings in which something happens: a hand that lays a tile, a hand that draws, a candle in the wind, a stork that blinks.
// Their files are in layers (`data-part`) and show the moment in which the movement begins.
import { clamp, keepAlive, soft } from './wind';
import { bell, bend, breath, placed, to, type Move, type Now } from './bend';

const { cos, exp, hypot, max, min, PI, sin } = Math;
type Point = [number, number];
type Life = (svg: SVGSVGElement) => (now: Now, alive: number, dt: number) => void;

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const between = (a: Point, b: Point, k: number): Point => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const line = (points: Point[]) => 'M' + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
/** Softer than `soft`: a hand neither starts nor stops with a jerk. */
const calmly = (a: number, b: number, v: number) => { const k = clamp((v - a) / (b - a)); return k * k * k * (k * (6 * k - 15) + 10); };
const part = (svg: SVGSVGElement, name: string) => svg.querySelector<SVGPathElement>(`path[data-part="${name}"]`)!;
const parts = (svg: SVGSVGElement, name: string) => svg.querySelectorAll<SVGPathElement>(`[data-part="${name}"] path`);

/** One slow round of 17 seconds: it hovers, sets the tile down, lets go, looks at it, and takes it again. */
const building: Life = (svg) => {
  const ROUND = 17, UP: Point[] = [[597, 520], [742, 459], [892, 550], [752, 617]], DOWN: Point[] = [[597, 612], [748, 545], [899, 612], [752, 680]];
  const at = { tile: 0, free: 0, bob: 0 }, arm = (x: number) => calmly(30, 620, x);
  const drop = (x: number) => arm(x) * (at.tile * (85 - 0.05 * max(0, x - 620)) + at.bob - at.free * (1 + 0.0006 * (x - 600)));
  // the shoulder stays, the hand travels
  const hand = bend(parts(svg, 'hand'), [
    { on: arm, by(x, _, w) { to.x += w * (at.tile * 2 - at.free * 0.25); to.y += drop(x); } },
    { on: (x, y) => clamp((y - 300) / 140) * clamp((330 - x) / 130), by(_, y, w, { t, wind }) { to.x += sin(t * 1.2 - y * 0.012) * 3.2 * w * (1 + wind); } },
  ]);
  const cloth = bend(parts(svg, 'cloth'), [{ on: () => 1, by(x, y, _, { t, wind }) {
    const f = clamp((x - 170) / 700), g = (f * f * 0.75 + f * 0.25) * (1 + wind * 0.55);
    to.x += sin(x * 0.008 - t * 1.1) * 7 * g + wind * 10 * f;
    to.y += drop(min(x, 520)) * 0.42 * (1 - 0.5 * f) + (sin(x * 0.0115 - t * 1.75 + y * 0.003) * 20 + sin(x * 0.023 - t * 2.7 - y * 0.006) * 5) * g;
  } }]);
  const held = [...parts(svg, 'held')], tiles = [...svg.querySelectorAll<SVGGElement>('[data-tile]')].map((tile) => ({ tile, late: Number(tile.dataset.tile) }));
  let round = -1;
  return (now, alive, dt) => {
    round = (round + dt) % ROUND;
    at.tile = calmly(1.4, 4.2, round) - calmly(13.6, 16.4, round);
    at.free = 30 * (calmly(5.2, 6.8, round) - calmly(11.6, 13.2, round));
    at.bob = sin(now.t * 1.1) * 1.6 * (1 - at.tile);
    hand(now, alive);
    cloth(now, alive);
    const [L, T, R, B] = UP.map(([x, y], i): Point => [mix(x, DOWN[i][0], at.tile), mix(y, DOWN[i][1], at.tile) + at.bob * alive]), low = ([x, y]: Point): Point => [x, y + 17];
    [[L, B, R, low(R), low(B), low(L)], [L, T, R, B], [between(L, B, 0.3), B, between(B, R, 0.96), [B[0], B[1] - 8] as Point], [between(T, R, 0.36), R, [R[0] - 9, R[1] + 1] as Point]]
      .forEach((points, i) => held[i].setAttribute('d', line(points) + 'Z'));
    // the neighbours feel it land
    for (const { tile, late } of tiles) {
      const t = round - 3.75 - late;
      tile.setAttribute('transform', `translate(0 ${(t > 0 && t < 3 ? sin(t * 7) * exp(-t * 3.2) * 4.5 : 0).toFixed(2)})`);
    }
  };
};

/** Four sheets float, the pencil sways, and its line hangs from the point like a thread. */
const drawing: Life = (svg) => {
  const pen = { x: 0, y: 0 };
  const hand = bend(parts(svg, 'hand'), [{ on: (x) => soft(-20, 400, x), by(_, __, w) { to.x += w * pen.x; to.y += w * pen.y; } }]);
  const sheets = [...svg.querySelectorAll<SVGGElement>('[data-paper]')].map((sheet) => {
    const [i, cx, cy] = sheet.dataset.paper!.split(' ').map(Number);
    return bend(sheet.querySelectorAll('path'), [{ on: () => 1, by(x, y, _, { t, wind }) {
      const h = t * (0.62 + i * 0.07) + i * 1.9, a = (sin(h) * 0.045 + sin(h * 1.7) * 0.012) * (1 + wind * 0.8), u = x - cx, v = y - cy;
      to.x += u * (cos(a) - 1) - v * sin(a) + sin(h * 0.8) * 7 + wind * 16;
      to.y += u * sin(a) + v * (cos(a) - 1) + sin(h * 1.15 + 1) * 11 - wind * 7 + sin(u * 0.016 - t * 1.7 + i) * 3.4 * (1 + wind);
    } }]);
  });
  const thread = part(svg, 'line');
  return (now, alive) => {
    const { t, wind } = now;
    pen.x = sin(t * 0.9) * 3.2;
    pen.y = sin(t * 1.8) * 1.5;
    hand(now, alive);
    sheets.forEach((sheet) => sheet(now, alive));
    const ends: Point[] = [[-14, 846], [230, 872], [352, 742], [532 + pen.x * alive, 653 + pen.y * alive]], above: Point[] = [], below: Point[] = [];
    const on = (k: number, j: 0 | 1) => { const u = 1 - k; return ends[0][j] * u * u * u + 3 * ends[1][j] * u * u * k + 3 * ends[2][j] * u * k * k + ends[3][j] * k * k * k; };
    for (let i = 0; i <= 44; i++) {
      const k = i / 44, x = on(k, 0), y = on(k, 1), X = on(k + 0.01, 0) - x, Y = on(k + 0.01, 1) - y, long = hypot(X, Y), half = (7.5 - 5.2 * k * k * k) / 2;
      const sway = sin(k * 9 + t * 1.5) * 5.5 * (1 - k) * soft(0, 1, k * 5 + 0.3) * (1 + wind) * alive;
      above.push([x - (Y / long) * half, y + sway + (X / long) * half]);
      below.push([x + (Y / long) * half, y + sway - (X / long) * half]);
    }
    thread.setAttribute('d', line([...above, ...below.reverse()]) + 'Z');
  };
};

/** The air goes past behind the wax, wisps rise over the flame, and the flame only breathes. */
const candle: Life = (svg) => {
  const X = 332, FOOT = 419;
  const wave = (x: number, y: number, { t }: Now, w: number): Point => [sin(x * 0.009 - t * 0.9 + y * 0.004) * 5 * w, (sin(x * 0.0125 - t * 1.35 + y * 0.005) * 9 + sin(x * 0.026 - t * 2.1 - y * 0.008) * 2.6) * w];
  const near = (x: number) => 0.3 + 0.8 * clamp((Math.abs(x - X) - 70) / 330); // the air is calmest beside the candle
  const air = bend(parts(svg, 'air'), [{ on: near, by(x, y, w, now) { const [a, b] = wave(x, y, now, w * (1 + now.wind * 0.8)); to.x += a; to.y += b; } }]);
  const wisps = [...svg.querySelectorAll<SVGPathElement>('[data-wisp]')].map((path) => { const [at, y, long, thick, speed] = path.dataset.wisp!.split(' ').map(Number); return { path, at, y, long, thick, speed }; });
  const flames = ['flame', 'core'].map((name) => { const path = part(svg, name); return { path, d: path.getAttribute('d')! }; });
  let far = 0;
  return (now, alive, dt) => {
    const { t, wind } = now;
    far += dt * (1 + wind * 2.6);
    air(now, alive);
    for (const { path, at, y, long, thick, speed } of wisps) {
      const from = ((at + far * speed) % 1600) - long - 80, above: Point[] = [], below: Point[] = [];
      for (let i = 0; i <= 28; i++) {
        const k = i / 28, x = from + k * long, mid = y - (y < 170 ? 36 : 58) * exp(-(((x - X) / 125) ** 2)) + wave(x, y, now, near(x) * (1 + wind * 0.8))[1] * 1.1 * alive, half = i && i < 28 ? (thick * sin(PI * k ** 0.8) ** 1.3) / 2 : 0;
        above.push([x, mid - half]);
        below.push([x, mid + half]);
      }
      path.setAttribute('d', line([...above, ...below.reverse()]) + 'Z');
    }
    const tall = (sin(t * 1.15) * 0.022 + sin(t * 2.9 + 1) * 0.009 - wind * 0.035) * alive, lean = (sin(t * 0.7) * 2.2 + wind * 10) * alive;
    flames.forEach(({ path, d }, core) => {
      const l = lean * (core ? 1.1 : 1), h = tall * (core ? 1.6 : 1);
      path.setAttribute('d', d.replace(/([\d.]+) ([\d.]+)/g, (_, a: string, b: string) => {
        const x = Number(a), y = Number(b), k = clamp((FOOT - y) / 206);
        return `${(x + l * k ** 1.7 + sin(t * 2.3 - k * 2.4) * 1.7 * k * k * alive - (x - X) * h * 0.35 * k).toFixed(2)} ${(FOOT - (FOOT - y) * (1 + h * k)).toFixed(2)}`;
      }));
    });
  };
};

/** It breathes, looks around a little, and closes a real eyelid. */
const stork: Life = (svg) => {
  const moves: Move[] = [
    { on: (x, y) => (y < 450 ? max(soft(400, 180, y), soft(262, 248, x)) : 0), by(_, __, w, { t, wind }) { to.x += w * (sin(t * 0.5) * 3.4 + wind * 4); to.y += w * (sin(t * 0.77 + 1) - sin(1)) * 2.2; } },
    { on: (x, y) => bell(x, y, 470, 500, 150, 130), by(_, __, w, { t }) { const b = breath(t, 5.2); to.x -= w * b * 1.5; to.y -= w * b * 3.2; } },
    { on: (x, y) => (x < 335 && x > 258 && y > 360 && y < 540 ? soft(325, 275, x) * soft(360, 450, y) : 0), by(_, y, w, { t, wind }) { to.x += w * sin(t * 1.9 - y * 0.03) * 2.4 * (1 + wind); } },
    { on: (x, y) => (x > 560 && y > 500 ? soft(590, 740, x) : 0), by(x, _, w, { t, wind }) { to.y += w * sin(t * 1.3 - x * 0.02) * 2.6 * (1 + wind * 1.5); } },
  ];
  const body = bend(svg.querySelectorAll('path:not([data-part])'), moves), lid = part(svg, 'lid'), lash = part(svg, 'lash');
  const OPEN: Point[] = [[313, 187], [318, 172], [327, 164.5], [338, 165.5], [352.5, 169]], SHUT: Point[] = [[313, 187], [321, 187.4], [332, 188], [342, 182], [352.5, 169]];
  const curve = (p: Point[], start: string) => {
    let d = start + p[0].map((v) => v.toFixed(1)).join(' ');
    for (let i = 0; i < 4; i++) {
      const a = p[max(0, i - 1)], b = p[i], c = p[i + 1], e = p[min(4, i + 2)];
      d += 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, ...c].map((v) => v.toFixed(1)).join(' ');
    }
    return d;
  };
  const blink = (k: number) => (k > 0 && k < 0.26 ? sin((k / 0.26) * PI) : 0);
  return (now, alive) => {
    body(now, alive);
    const c = now.t % 9.5, shut = min(1, max(blink(c - 2.6), blink(c - 7.2), blink(c - 7.56)) * 1.25), seen = shut > 0.02;
    lid.style.display = lash.style.display = seen ? '' : 'none';
    if (!seen) return;
    const upper = OPEN.map(([x, y]) => placed(x, y, moves, now, alive)), lower = OPEN.map((p, i) => placed(...between(p, SHUT[i], shut), moves, now, alive));
    lash.setAttribute('d', curve(lower, 'M'));
    lid.setAttribute('d', `${curve(upper, 'M')}${curve([...lower].reverse(), 'L')}Z`);
  };
};

const SCENES: Record<string, Life> = { building, drawing, candle, stork };

/** Begins a scene and gives back what ends it. */
export function play(svg: SVGSVGElement, name: string) {
  const draw = SCENES[name](svg), now: Now = { t: 0, wind: 0 };
  return keepAlive(svg, (dt, wind, alive) => {
    const step = dt * (1 + wind * 1.1);
    now.t += step;
    now.wind = wind;
    draw(now, alive, dt);
  });
}
