'use client';
// The start of a project. The website fills the window, then the camera pulls back until the website
// stands on the laptop of the photo. On a phone, or without a photo that fits, it stands on the
// client's colour.
import { useRef, type CSSProperties, type ReactNode } from 'react';
import Image from 'next/image';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Screen, screenSources } from '@/components/Screen';
import type { Project } from '@/content';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { curlAway } from './curl';

type Point = readonly [x: number, y: number];
type Four = readonly [Point, Point, Point, Point]; // from the top left, clockwise

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

/** The transform that puts the corners of a w by h box on four points. */
function onto([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]: Four, w: number, h: number) {
  const ax = x1 - x2, bx = x3 - x2, sx = x0 - x1 + x2 - x3;
  const ay = y1 - y2, by = y3 - y2, sy = y0 - y1 + y2 - y3;
  const d = ax * by - bx * ay, g = (sx * by - bx * sy) / d, k = (ax * sy - sx * ay) / d;
  const m = [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1];
  return `matrix3d(${m.map((v) => +v.toFixed(8)).join()})`;
}

export function Arrival({ project, children }: { project: Project; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const { cover, screen, phone, glass, colour } = project;
  const view = screenSources(project);

  usePage(() => {
    const el = root.current;
    if (!el || !screen || prefersReducedMotion()) return;
    const stage = el.querySelector<HTMLElement>('.arrive__stage')!, site = el.querySelector<HTMLElement>('.arrive__site')!, image = site.querySelector('img')!, photo = el.querySelector<HTMLElement>('.arrive__photo');
    const upright = matchMedia('(max-aspect-ratio: 4/5)');
    let W = 0, H = 0, bw = 0, bh = 0, bx = 0, by = 0, open = 0, more = 0, landing: Four | undefined, room: { zoom: number; x: number; y: number } | null;

    const measure = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      // At the start the website fills the window. Its size and place come from the styles. Only its
      // first view arrives on the laptop, so what goes on below that is cut off on the way. The styles
      // lift it by a part of its own height, which changes then, so from here on the lift is in pixels.
      site.style.transform = site.style.height = site.style.translate = '';
      const box = site.getBoundingClientRect(), edge = stage.getBoundingClientRect();
      [bw, bh, bx, by] = [box.width, (box.height * parseFloat(getComputedStyle(site).getPropertyValue('--view'))) / 100, box.left - edge.left, box.top - edge.top];
      site.style.translate = `${bx - site.offsetLeft}px ${by - site.offsetTop}px`;
      open = Math.max(bh, H - by);
      more = Math.min(box.height - bh, bh * 0.7);
      const tall = upright.matches && !!phone, ratio = bw / bh;
      room = null;
      if (glass && photo && !upright.matches) {
        // The photo covers the window, moved up or down so the laptop stands in the middle.
        const scale = Math.max(W / cover.width, H / cover.height), pw = cover.width * scale, ph = cover.height * scale;
        const middle = ((glass[1] + glass[3] + glass[5] + glass[7]) / 400) * ph;
        const left = (W - pw) / 2, top = Math.max(H - ph, Math.min(0, H / 2 - middle));
        Object.assign(photo.style, { width: `${pw}px`, height: `${ph}px`, left: `${left}px`, top: `${top}px`, transformOrigin: `${-left}px ${-top}px` });
        const [a, b, c, d] = [0, 2, 4, 6].map((i) => [left + (glass[i] / 100) * pw, top + (glass[i + 1] / 100) * ph] as const);
        landing = [a, b, c, d];
        const l = Math.max(a[0], d[0]), r = Math.min(b[0], c[0]), t = Math.max(a[1], b[1]), u = Math.min(c[1], d[1]);
        const zoom = Math.max(W / (r - l), H / (u - t)) * 1.03; // here the glass is larger than the window
        room = { zoom, x: W / 2 - ((l + r) / 2) * zoom, y: H / 2 - ((t + u) / 2) * zoom };
      } else {
        const w = tall ? Math.min(W * 0.62, H * 0.6 * ratio) : Math.min(W * 0.72, H * 0.7 * ratio), h = w / ratio;
        const x = (W - w) / 2, y = tall ? Math.max(H * 0.06, (H * 0.72 - h) / 2) : (H - h) / 2;
        landing = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
      }
    };
    const place = (progress: number) => {
      if (!landing) return;
      const e = 1 - (1 - clamp(progress / 0.9)) ** 2; // quick at first, then it slows down
      let scale = 1, x = 0, y = 0;
      if (room && photo) {
        scale = room.zoom ** (1 - e);
        const back = (scale - 1) / (room.zoom - 1);
        x = room.x * back;
        y = room.y * back;
        photo.style.transform = `matrix(${scale.toFixed(5)}, 0, 0, ${scale.toFixed(5)}, ${x.toFixed(2)}, ${y.toFixed(2)})`;
      }
      const lean = smooth(clamp(room ? e / 0.6 : e));
      const start: Four = [[0, 0], [bw, 0], [bw, bh], [0, bh]]; // counted from where the website stands
      const to = landing.map(([px, py], i) => [start[i][0] + (px * scale + x - bx - start[i][0]) * lean, start[i][1] + (py * scale + y - by - start[i][1]) * lean] as const) as unknown as Four;
      site.style.transform = progress > 0 ? onto(to, bw, bh) : '';
      site.style.height = progress > 0 ? `${(open + (bh - open) * lean).toFixed(1)}px` : '';
      site.style.setProperty('--off', lean.toFixed(3)); // how far it has come off the window
      // Once it stands there, the website scrolls on the device.
      const run = smooth(clamp((progress - 0.55) / 0.45)) * more;
      image.style.transform = run > 0.5 ? `translate3d(0, ${-run.toFixed(1)}px, 0)` : '';
    };
    ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: (self) => place(self.progress), onRefresh: (self) => { measure(); place(self.progress); } });
    if (!upright.matches) curlAway(stage, el, 'left'); // the text is on the right, and on a phone it fills the width
    return () => {
      site.style.transform = site.style.height = site.style.translate = image.style.transform = '';
      site.style.removeProperty('--off');
      photo?.removeAttribute('style');
    };
  });

  return (
    <header ref={root} className={`arrive${screen ? '' : ' arrive--still'}${glass ? ' arrive--room' : ''}`} style={{ '--colour': colour } as CSSProperties}>
      <div className="arrive__stage">
        {(glass || !screen) && <div className="arrive__photo"><Image src={cover.src} alt={screen ? '' : cover.alt} width={cover.width} height={cover.height} quality={85} sizes="max(130vw, 170vh)" /></div>}
        <div className="arrive__front">
          {screen && <div className={`arrive__site ${view.className}`} style={view.style}><Screen project={project} first /></div>}
          <div className="arrive__plate window__plate">{children}</div>
        </div>
      </div>
    </header>
  );
}
