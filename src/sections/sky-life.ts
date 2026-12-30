// The sky above the mountain (drawings/mountain.svg). The rock never moves. One wave runs through the clouds from left to right,
// the big one passes behind the peak, and the loose ribbons drift by and come back on the other side.
import { clamp, keepAlive, read, type Shape } from './wind';

const { sin } = Math;
const SPAN = 2240; // how far a ribbon goes before it comes back, much further than the window shows

/** Brings the sky to life and gives back what ends it. */
export function blow(svg: SVGSVGElement) {
  const cloud = [...svg.querySelectorAll<SVGPathElement>('[data-part="cloud"] path')].map(read);
  for (const { points } of cloud) for (let i = 0; i < points.length; i++) if (points[i] < 1.2) points[i] = -60; // its cut edge stays outside the frame
  const ribbons = [...svg.querySelectorAll<SVGGElement>('[data-free]')].map((group) => {
    const [from, wide, at, down, scale, speed] = group.dataset.free!.split(' ').map(Number);
    group.removeAttribute('transform'); // from here on its points are moved
    return { from, wide, at, down, scale, speed, shapes: [...group.querySelectorAll('path')].map(read) };
  });

  let time = 0, way = 0;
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
  return keepAlive(svg, (dt, wind, alive) => {
    time += dt * (1 + wind * 1.3);
    way += dt * (1 + wind * 3);
    const strength = (1 + wind * 0.7) * alive;
    put(cloud, (x, y) => { const pull = (0.3 + 0.95 * clamp((x - 120) / 850)) * strength; wave(x, y, pull); dx += x + pull * wind * 14; dy += y; });
    for (const { from, wide, at, down, scale, speed, shapes } of ribbons) {
      const left = (((at + way * speed) % SPAN) + SPAN) % SPAN - wide - 80;
      put(shapes, (x, y) => { const X = (x - from) * scale + left; wave(X, y + down, 1.05 * strength); dx += X; dy += y + down; });
    }
  });
}
