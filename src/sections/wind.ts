// What the living drawings share: their points, the wind that a mouse makes as it passes, and a clock that runs only while they are seen.
import { gsap } from 'gsap';
import { canHover, isCalm } from '@/engine';

const { exp, hypot, max, min } = Math;
export const clamp = (v: number) => max(0, min(1, v));
/** 0 before a, 1 after b, and a soft way between them. The other way round when a is the larger one. */
export const soft = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

export interface Shape { path: SVGPathElement; commands: (readonly [string, number])[]; points: Float32Array }
export function read(path: SVGPathElement): Shape {
  const commands: (readonly [string, number])[] = [], points: number[] = [];
  for (const [, letter, rest] of path.getAttribute('d')!.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const n = (rest.match(/-?[\d.]+/g) ?? []).map(Number);
    commands.push([letter, n.length / 2]);
    points.push(...n);
  }
  return { path, commands, points: Float32Array.from(points) };
}

/** Calls `draw` for every frame that can be seen: seconds since the last one, how strong the wind is, and how far it has come to life (it begins exactly as it is drawn). */
export function keepAlive(svg: SVGSVGElement, draw: (dt: number, wind: number, alive: number) => void) {
  let wind = 0, want = 0, alive = 0, running = false, skip = 0, saved = 0, frames = 0, late = 0, done = false;
  const tick = (_: number, ms: number) => {
    if (isCalm()) { end(); return; } // a computer that cannot keep up
    if (svg.hasAttribute('data-held')) return; // it waits as it is
    saved += min(ms, 50);
    if (skip && frames++ % 2) return;
    if (!skip) frames++;
    if (ms > 26 && ms < 400) late++;
    if (frames >= 90) { if (late > 45) { if (skip) { end(); return; } skip = 1; } frames = late = 0; }
    const dt = saved / 1000;
    saved = 0;
    alive = min(1, alive + dt / 2);
    want *= exp(-dt * 0.9);
    wind += (want - wind) * (1 - exp(-dt * 2.2));
    draw(dt, wind, alive);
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
    if (pt && now - pt < 120 && e.clientY > box.top && e.clientY < box.bottom && e.clientX > box.left && e.clientX < box.right) want = min(1, want + speed * 0.03);
    px = e.clientX; py = e.clientY; pt = now;
  };
  const touch = () => { want = 1; };
  if (canHover()) addEventListener('pointermove', move, { passive: true });
  svg.addEventListener('click', touch);
  draw(0, 0, 0);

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
