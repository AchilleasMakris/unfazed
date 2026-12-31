// The horse of the opening is alive: wind in its mane, breath, a nod, ears that turn, and an eye that follows the pointer
// and blinks. Unfazed. Every point of the drawing (drawings/horse.svg, 1152 x 864) knows how much each movement pulls on it.
import { gsap } from 'gsap';
import { canHover, isCalm } from '@/engine';

const { cos, exp, hypot, max, min, PI, random, sin } = Math;
type Point = readonly [number, number];

const clamp = (v: number) => max(0, min(1, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const bell = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => exp(-(((x - cx) / rx) ** 2) - (((y - cy) / ry) ** 2));

/** Where the mane grows, and the lock on the forehead. The wind never reaches past these lines. */
const ROOT: readonly Point[] = [[446, 40], [452, 140], [482, 190], [560, 212], [628, 252], [700, 322], [752, 388], [800, 456], [850, 520], [905, 556], [1000, 590], [1160, 630]];
const LOCK: readonly Point[] = [[352, 150], [318, 196], [268, 262], [246, 300], [232, 350]];
const NECK: Point = [700, 560], EYE: Point = [368, 362], EAR: Point = [430, 212], FAR_EAR: Point = [326, 184], NOSE: Point = [208, 614];

/** How far a point is from a line, and on which side. */
function side(line: readonly Point[], x: number, y: number) {
  let nearest = 1e9, turn = 0;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = line[i - 1], [c, d] = line[i], vx = c - a, vy = d - b, length = hypot(vx, vy);
    const t = clamp(((x - a) * vx + (y - b) * vy) / (length * length)), q = hypot(x - a - vx * t, y - b - vy * t);
    if (q < nearest) { nearest = q; turn = vx * (y - b) - vy * (x - a); }
  }
  return turn < 0 ? nearest : -nearest;
}

/** x, y, then: wind, how far from the root, where along it, forehead, head, ear, far ear, nostril, chest, back, brow. */
const SIZE = 13;
function weigh(x: number, y: number) {
  let wind = 0, far = 0, along = 0, lock = 0;
  const root = side(ROOT, x, y);
  if (x > 440 && root > 0) { wind = min(1, root / 230) ** 1.45; far = root; along = (x - 446) * 0.7 + (y - 40) * 0.7; }
  else if (x < 335 && y > 140 && y < 345) {
    const l = -side(LOCK, x, y);
    if (l > 0) { lock = 1; far = l; along = y; wind = min(1, l / 95) ** 1.5 * 0.4; }
  }
  const head = 1 - smooth((y * 0.75 + x * 0.66 - 690) / 290);
  const ear = x > 362 ? clamp((206 - y) / 130) ** 1.25 * (1 - smooth((x - (397 + (y - 80) * 0.65)) / 40)) * smooth((x - 362) / 8) : 0;
  const farEar = x > 262 && x < 366 ? clamp((182 - y) / 92) ** 1.25 * (1 - smooth((x - 350) / 16)) : 0;
  return [wind, far, along, lock, head, ear, farEar, bell(x, y, NOSE[0], NOSE[1], 40, 40), bell(x, y, 470, 790, 120, 85), bell(x, y, 1000, 640, 180, 60), y < 346 ? bell(x, y, 347, 325, 30, 24) : 0];
}

// The eye: two curves that meet when it is closed.
type Curve = readonly [Point, Point, Point, Point];
const STEPS = 14;
const LOW: Curve = [[342, 367], [351, 374.5], [373, 376], [393, 354]], UP: Curve = [[342, 367], [344, 342.5], [368, 348], [393, 354]];
const bezier = (a: number, b: number, c: number, d: number, t: number) => { const u = 1 - t; return a * u * u * u + 3 * b * u * u * t + 3 * c * u * t * t + d * t * t * t; };
const on = (c: Curve, t: number): Point => [bezier(c[0][0], c[1][0], c[2][0], c[3][0], t), bezier(c[0][1], c[1][1], c[2][1], c[3][1], t)];
const points = (c: Curve) => Array.from({ length: STEPS + 1 }, (_, i) => on(c, i / STEPS));
const path = (all: readonly Point[]) => `M${all.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
/** A brush stroke with pointed ends, between two heights above a curve. */
function stroke(all: readonly Point[], low: number, high: number, from = 0, to = 1) {
  const part = all.map((p, i) => [p, i / STEPS] as const).filter(([, t]) => t >= from - 1e-6 && t <= to + 1e-6);
  const wide = (t: number) => (high - low) / 2 * sin(PI * clamp((t - from) / (to - from))) ** 0.6, middle = (low + high) / 2;
  return path([...part.map(([[x, y], t]): Point => [x, y - middle - wide(t)]), ...part.reverse().map(([[x, y], t]): Point => [x, y - middle + wide(t)])]);
}

/** The breath that can be seen. On a phone the horse stands at the edge of the screen, so there it falls down. */
const AIR: readonly Curve[] = [[[166, 697], [150, 738], [112, 752], [62, 742]], [[186, 709], [172, 764], [122, 790], [58, 776]], [[207, 715], [200, 778], [160, 816], [104, 812]]];
const AIR_AT_EDGE: readonly Curve[] = [[[178, 706], [178, 744], [170, 778], [152, 808]], [[204, 716], [208, 760], [202, 800], [186, 836]], [[230, 720], [238, 758], [237, 792], [226, 824]]];

/** Brings the drawing to life and gives back what ends it. */
export function live(svg: SVGSVGElement) {
  const get = (name: string) => svg.querySelector<SVGElement>(`[data-part="${name}"]`)!;
  const eye = Object.fromEntries(['eye', 'gap', 'ball', 'iris', 'low', 'rim', 'lid1', 'lid2', 'corner', 'under'].map((n) => [n, get(n)]));
  const breaths = [0, 1, 2].map((n) => get(`air${n}`));
  const shapes = [...svg.querySelectorAll('[data-skin]')].map((shape) => {
    const commands: (readonly [string, number])[] = [], all: number[] = [];
    for (const [, letter, rest] of shape.getAttribute('d')!.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
      const n = (rest.match(/-?[\d.]+/g) ?? []).map(Number);
      commands.push([letter, n.length / 2]);
      for (let i = 0; i < n.length; i += 2) all.push(n[i], n[i + 1], ...weigh(n[i], n[i + 1]).map((v) => (v < 0.002 ? 0 : v)));
    }
    return { shape, commands, all: Float32Array.from(all) };
  });

  // Now
  let time = 0, alive = 0, wind = 0, chest = 0, nod = 0, nose = 0, ear = 0, farEar = 0, open = 1, lookX = 0, lookY = 0, tilt = 0, air = -1;

  function drawBody() {
    const gust = 1 + wind * 1.1, turn = cos(nod + tilt) - 1, lean = sin(nod + tilt);
    const earX = cos(ear) - 1, earY = sin(ear), farX = cos(farEar) - 1, farY = sin(farEar);
    for (const { shape, commands, all } of shapes) {
      let d = '', j = 0;
      for (const [letter, count] of commands) {
        d += letter;
        for (let i = 0; i < count; i++, j += SIZE) {
          const X = all[j], Y = all[j + 1], w = all[j + 2] * alive, head = all[j + 6], e = all[j + 7], f = all[j + 8], n = all[j + 9];
          let x = X, y = Y;
          if (w) {
            const far = all[j + 3], along = all[j + 4], a = time * 1.55 - far * 0.0125 + along * 0.0042, b = time * 2.6 - far * 0.021 - along * 0.0075;
            y += w * (gust * (sin(a) * 15 + sin(b) * 5.5) - wind * 7);
            x += w * (cos(a * 0.9) * 5 * gust + wind * (all[j + 5] ? 5 : 9));
          }
          if (head) { const dx = X - NECK[0], dy = Y - NECK[1]; x += head * (dx * turn - dy * lean); y += head * (dx * lean + dy * turn); }
          if (e) { const dx = X - EAR[0], dy = Y - EAR[1]; x += e * (dx * earX - dy * earY); y += e * (dx * earY + dy * earX); }
          if (f) { const dx = X - FAR_EAR[0], dy = Y - FAR_EAR[1]; x += f * (dx * farX - dy * farY); y += f * (dx * farY + dy * farX); }
          if (n) { x += n * nose * (X - NOSE[0]) * 0.24; y += n * nose * (Y - NOSE[1]) * 0.16; }
          x -= all[j + 10] * chest * 8;
          y -= all[j + 11] * chest * 6 + all[j + 12] * (open - 1) * 4.5;
          d += `${(x * 10 | 0) / 10} ${(y * 10 | 0) / 10} `;
        }
      }
      shape.setAttribute('d', d);
    }
  }

  let drawn = 1;
  function drawEye() {
    eye.eye.setAttribute('transform', `rotate(${((nod + tilt) * 180 / PI).toFixed(3)} ${NECK.join(' ')})`);
    // Along the eye, which slants. It fills its height, so a look up or down is seen in the lid.
    eye.iris.setAttribute('transform', `translate(${(lookX * 9).toFixed(2)} ${(lookY * 4 - lookX * 2).toFixed(2)})`);
    if (Math.abs(open - drawn) < 0.002) return;
    drawn = open;
    const up = points(UP.map(([x, y], i) => [mix(LOW[i][0], x, open), mix(LOW[i][1], y, open)] as const) as unknown as Curve), low = points(LOW);
    eye.gap.setAttribute('d', path([...up, ...[...low].reverse()]));
    eye.ball.style.display = open > 0.015 ? '' : 'none';
    eye.low.setAttribute('d', stroke(low, -3.6, 0.4));
    eye.rim.setAttribute('d', stroke(up, -0.4, mix(0.2, 4.8, open)));
    eye.lid1.setAttribute('d', stroke(up, mix(0, 5.2, open), mix(4.2, 7.4, open), mix(0, 0.12, open)));
    eye.lid2.setAttribute('d', stroke(up, mix(9, 9.2, open), mix(10.8, 11, open), 0.16, 0.86));
    const at = (a: number, b: number) => mix(a, b, open).toFixed(1);
    eye.corner.setAttribute('d', `M329 381.5C333 377 335 ${at(369, 365)} ${at(343, 342)} ${at(362.5, 357)}C345 ${at(363, 357)} 348 ${at(365, 358)} 347 ${at(367, 364)}L350 372C343 374 339 380 329 381.5Z`);
    eye.under.setAttribute('transform', `translate(0 ${(open * 2.4).toFixed(2)})`);
  }

  let atEdge = false;
  function drawBreath() {
    (atEdge ? AIR_AT_EDGE : AIR).forEach((curve, n) => {
      const t = air < 0 ? -1 : (air - n * 0.13) / 1.25, from = clamp(t * 1.5 - 0.5), to = 1 - (1 - clamp(t * 1.35)) ** 2.2;
      if (t <= 0 || t >= 1 || to - from < 0.02) { if (breaths[n].getAttribute('d')) breaths[n].setAttribute('d', ''); return; }
      const one: Point[] = [], other: Point[] = [];
      for (let i = 0; i <= 16; i++) {
        const u = mix(from, to, i / 16), [x, y] = on(curve, u), [x2, y2] = on(curve, u + 0.01), length = hypot(x2 - x, y2 - y) || 1, w = 4 * sin(PI * i / 16) * (1 - t * 0.5);
        one.push([x - (y2 - y) / length * w, y + (x2 - x) / length * w]);
        other.push([x + (y2 - y) / length * w, y - (x2 - x) / length * w]);
      }
      breaths[n].setAttribute('d', path([...one, ...other.reverse()]));
    });
  }

  // What it does next
  let want = 0, breath = 0, deep = 1, takes = 5.2, count = 0, blown = false, story = -1, rest = 0, flick = -1, flickFar = false, nextFlick = 3.5, armed = false;
  let at: Point | null = null, hold = 0, aim = 0, glance = 1.5, toX = 0, toY = 0, headY = 0, blink = -1, nextBlink = 2.2;
  const breathe = (big: boolean) => {
    breath = 0; blown = !big; // only a deep breath can be seen
    deep = big ? 2.1 : 0.9 + random() * 0.25;
    takes = big ? 4.2 : 4.7 + random() * 1.1;
    if (big) count = 0;
  };
  /** Wide eyes, one deep breath, and back to rest. */
  const wake = () => { if (story >= 0) return; story = 0; rest = 14; flick = 0; flickFar = false; nextFlick = 6 + random() * 5; };

  /** It looks at the pointer, wherever that is on the screen. Without one it looks about by itself. */
  function gaze(dt: number) {
    if (at && hold > 0 && (hold -= dt) <= 0) { at = null; glance = 0; }
    if (at) {
      if ((aim -= dt) > 0) return;
      aim = 0.1; // the page may have been scrolled under a pointer that rests
      const box = svg.getBoundingClientRect(), dx = at[0] - box.left - box.width * EYE[0] / 1152, dy = at[1] - box.top - box.height * EYE[1] / 864, far = hypot(dx, dy, box.width * 0.12);
      toX = dx / far; toY = dy / far;
    } else if ((glance -= dt) < 0) { glance = 2.2 + random() * 3.2; toX = mix(-1, 0.5, random()); toY = mix(-0.4, 0.5, random()); }
  }

  function act(dt: number) {
    alive = min(1, alive + dt / 1.4); // it begins exactly as it is drawn
    want *= exp(-dt * 1.1);
    wind += (want - wind) * (1 - exp(-dt * 3));
    time += dt * (1 + wind * 0.9);
    rest -= dt;
    if (wind > 0.42) armed = true;
    else if (armed && wind < 0.38) { armed = false; if (rest < 0) wake(); }
    breath += dt / takes;
    if (breath >= 1) { count++; breathe((count >= 3 && random() < 0.6) || count > 4); }
    const inward = smooth(breath / 0.38), outward = smooth((breath - 0.44) / 0.42), full = (inward - outward) * deep, push = sin(PI * clamp((breath - 0.4) / 0.4)) * deep, ease = 1 - exp(-dt * 7);
    chest += (full - chest) * ease;
    nose += (push * 0.62 + inward * (1 - outward) * 0.18 - nose) * ease;
    nod += (full * 0.0042 - push * (deep > 1.5 ? 0.0062 : 0.0025) - nod) * ease;
    if (!blown && breath > 0.46) { blown = true; air = 0; atEdge = svg.getBoundingClientRect().left < 0; }
    if (air >= 0 && (air += dt) > 1.7) air = -1;
    if ((nextFlick -= dt) < 0 && story < 0) { flick = 0; flickFar = random() < 0.35; nextFlick = 6 + random() * 7; }
    let e = 0;
    if (flick >= 0) { flick += dt; e = sin(flick * 17) * exp(-flick * 5.2) * 0.3; if (flick > 1.1) { flick = -1; e = 0; } }
    ear = flickFar ? e * 0.15 : e;
    farEar = flickFar ? e * 0.8 : e * 0.25;
    if (story >= 0) {
      const before = story;
      story += dt;
      if (before < 1.4 && story >= 1.4) breathe(true);
      if (story > 4.5) story = -1;
    }
    gaze(dt);
    // The eye goes first and the head comes after it
    lookX += (toX - lookX) * (1 - exp(-dt * 9));
    lookY += (toY - lookY) * (1 - exp(-dt * 9));
    headY += (toY - headY) * (1 - exp(-dt * 1.8));
    tilt = headY * -0.018;
    if (blink < 0 && (nextBlink -= dt) < 0) { blink = 0; nextBlink = random() < 0.18 ? 0.12 : 2.6 + random() * 4; }
    let shut = 0;
    if (blink >= 0) { blink += dt; shut = blink < 0.09 ? smooth(blink / 0.09) : 1 - smooth((blink - 0.11) / 0.19); if (blink > 0.3) { blink = -1; shut = 0; } }
    const wide = story < 0 ? 0 : 0.14 * smooth(story / 0.3) * (1 - smooth((story - 1.5) / 0.9));
    open = (1 + wide - lookY * 0.13) * (1 - shut);
  }

  // It runs with everything else on the page, and only while it can be seen. A computer that cannot keep up draws
  // every second frame, and if that is still too much the horse stands still.
  let seen = false, running = false, skip = 0, saved = 0, frames = 0, late = 0, done = false;
  const tick = (_: number, ms: number) => {
    if (isCalm()) { end(); return; }
    saved += min(ms, 50);
    if (skip && frames++ % 2) return;
    if (!skip) frames++;
    if (ms > 26 && ms < 400) late++;
    if (frames >= 90) { if (late > 45) { if (skip) { end(); return; } skip = 1; } frames = late = 0; }
    act(saved / 1000);
    saved = 0;
    drawBody(); drawEye(); drawBreath();
  };
  const run = (go: boolean) => {
    if (go === running || done) return;
    running = go;
    saved = 0;
    if (go) gsap.ticker.add(tick); else gsap.ticker.remove(tick);
  };
  const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; run(seen); });
  watch.observe(svg);

  const near = (e: MouseEvent) => {
    const box = svg.getBoundingClientRect();
    return e.clientX > box.left - 60 && e.clientY > box.top - 60 && e.clientY < box.bottom + 60;
  };
  let px = 0, py = 0, pt = 0;
  const move = (e: PointerEvent) => {
    at = [e.clientX, e.clientY]; hold = 0;
    if (!running) return;
    const now = performance.now(), speed = hypot(e.clientX - px, e.clientY - py) / max(8, now - pt);
    if (near(e) && pt && now - pt < 120) want = min(1, want + speed * 0.035);
    px = e.clientX; py = e.clientY; pt = now;
  };
  const away = () => { at = null; glance = 0.6; };
  /** A finger is only there for a moment, so it looks at the place a little longer. */
  const finger = (e: PointerEvent) => { if (e.pointerType === 'touch') { at = [e.clientX, e.clientY]; hold = 2.4; aim = 0; } };
  const touch = () => { if (!running) return; want = 1; wake(); };
  if (canHover()) { addEventListener('pointermove', move, { passive: true }); document.documentElement.addEventListener('pointerleave', away); }
  addEventListener('pointerdown', finger, { passive: true });
  svg.addEventListener('click', touch);

  function end() {
    if (done) return;
    run(false);
    done = true;
    watch.disconnect();
    open = 1; drawBody(); drawEye(); // never stopped in the middle of a blink
    removeEventListener('pointermove', move);
    removeEventListener('pointerdown', finger);
    document.documentElement.removeEventListener('pointerleave', away);
    svg.removeEventListener('click', touch);
  }
  breathe(false);
  return end;
}
