// The sky above the mountain (drawings/mountain.svg). The rock never moves. One wave runs through the clouds from left to right,
// the big one passes behind the peak, and the loose ribbons drift by and come back on the other side.
import { gsap } from 'gsap';
import { canHover, isCalm } from '@/engine';

const { exp, hypot, max, min, sin } = Math;
const SPAN = 2240; // how far a ribbon goes before it comes back, much further than the window shows
const clamp = (v: number) => max(0, min(1, v));

interface Shape { path: SVGPathElement; commands: (readonly [string, number])[]; points: Float32Array }
function read(path: SVGPathElement): Shape {
  const commands: (readonly [string, number])[] = [], points: number[] = [];
  for (const [, letter, rest] of path.getAttribute('d')!.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const n = (rest.match(/-?[\d.]+/g) ?? []).map(Number);
    commands.push([letter, n.length / 2]);
    points.push(...n);
  }
  return { path, commands, points: Float32Array.from(points) };
}

/** Brings the sky to life and gives back what ends it. */
export function blow(svg: SVGSVGElement) {
  const cloud = [...svg.querySelectorAll<SVGPathElement>('[data-part="cloud"] path')].map(read);
  for (const { points } of cloud) for (let i = 0; i < points.length; i++) if (points[i] < 1.2) points[i] = -60; // its cut edge stays outside the frame
  const ribbons = [...svg.querySelectorAll<SVGGElement>('[data-free]')].map((group) => {
    const [from, wide, at, down, scale, speed] = group.dataset.free!.split(' ').map(Number);
    group.removeAttribute('transform'); // from here on its points are moved
    return { from, wide, at, down, scale, speed, shapes: [...group.querySelectorAll('path')].map(read) };
  });

  let time = 0, way = 0, wind = 0, want = 0, alive = 0;
  let dx = 0, dy = 0;
  const wave = (x: number, y: number, pull: number) => {
    dx = (sin(x * 0.0062 - time * 0.62 + y * 0.004) * 7 + sin(x * 0.0034 - time * 0.4) * 9) * pull;
    dy = (sin(x * 0.0105 - time * 1.05 + y * 0.006) * 8.5 + sin(x * 0.021 - time * 1.7 - y * 0.01) * 3) * pull;
  };
  const put = (shapes: Shape[], move: (x: number, y: number) => void) => {
    for (const { path, commands, points } of shapes) {
      let d = '', j = 0;
      for (const [letter, count] of commands) {
        d += letter;
        for (let i = 0; i < count; i++, j += 2) { move(points[j], points[j + 1]); d += `${(dx * 10 | 0) / 10} ${(dy * 10 | 0) / 10} `; }
      }
      path.setAttribute('d', d);
    }
  };
  function draw() {
    const strength = (1 + wind * 0.7) * alive;
    put(cloud, (x, y) => { const pull = (0.3 + 0.95 * clamp((x - 120) / 850)) * strength; wave(x, y, pull); dx += x + pull * wind * 14; dy += y; });
    for (const { from, wide, at, down, scale, speed, shapes } of ribbons) {
      const left = (((at + way * speed) % SPAN) + SPAN) % SPAN - wide - 80;
      put(shapes, (x, y) => { const X = (x - from) * scale + left; wave(X, y + down, 1.05 * strength); dx += X; dy += y + down; });
    }
  }

  // Like the horse: with everything else on the page, only while it can be seen, and never on a computer that cannot keep up.
  let running = false, skip = 0, saved = 0, frames = 0, late = 0, done = false;
  const tick = (_: number, ms: number) => {
    if (isCalm()) { end(); return; }
    saved += min(ms, 50);
    if (skip && frames++ % 2) return;
    if (!skip) frames++;
    if (ms > 26 && ms < 400) late++;
    if (frames >= 90) { if (late > 45) { if (skip) { end(); return; } skip = 1; } frames = late = 0; }
    const dt = saved / 1000;
    saved = 0;
    alive = min(1, alive + dt / 2); // it begins exactly as it is drawn
    want *= exp(-dt * 0.9);
    wind += (want - wind) * (1 - exp(-dt * 2.2));
    time += dt * (1 + wind * 1.3);
    way += dt * (1 + wind * 3);
    draw();
  };
  const run = (go: boolean) => {
    if (go === running || done) return;
    running = go;
    saved = 0;
    if (go) gsap.ticker.add(tick); else gsap.ticker.remove(tick);
  };
  const watch = new IntersectionObserver(([entry]) => run(entry.isIntersecting));
  watch.observe(svg);

  let px = 0, py = 0, pt = 0;
  const move = (e: PointerEvent) => {
    if (!running) return;
    const now = performance.now(), speed = hypot(e.clientX - px, e.clientY - py) / max(8, now - pt), box = svg.getBoundingClientRect();
    if (pt && now - pt < 120 && e.clientY > box.top && e.clientY < box.bottom) want = min(1, want + speed * 0.03);
    px = e.clientX; py = e.clientY; pt = now;
  };
  const touch = () => { want = 1; };
  if (canHover()) addEventListener('pointermove', move, { passive: true });
  svg.addEventListener('click', touch);
  draw();

  function end() {
    if (done) return;
    run(false);
    done = true;
    watch.disconnect();
    removeEventListener('pointermove', move);
    svg.removeEventListener('click', touch);
  }
  return end;
}
