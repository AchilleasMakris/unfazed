// Runs the relief on one canvas. Reads its geometry from the flat <Bend> under it, so the two can
// never disagree, and gives up quietly (leaving the flat version) when there is no real GPU.
import { gsap } from 'gsap';
import { Mesh, Program, Renderer, Triangle } from 'ogl';
import { ease, onScroll, isTouch } from '@/engine';
import { RADII } from './geometry';
import { fragment, vertex } from './shader';

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export type Sculpture = {
  /** Send the light down the lanes. The corner behind it takes the new colour. */
  repaint: (colour: string, duration?: number) => void;
  setActive: (on: boolean) => void;
  destroy: () => void;
};

export function createSculpture(host: HTMLElement, canvas: HTMLCanvasElement, colour: string): Sculpture | null {
  // Take the context first: software renderers would crawl, so they are refused here.
  const attrs = { alpha: false, depth: false, stencil: false, antialias: false, failIfMajorPerformanceCaveat: true, powerPreference: 'high-performance' } as const;
  if (!(canvas.getContext('webgl2', attrs) || canvas.getContext('webgl', attrs))) return null;

  const renderer = new Renderer({ canvas, alpha: false, depth: false, dpr: 1 });
  const gl = renderer.gl;
  const u = {
    uRes: { value: [1, 1] }, uCenter: { value: [0, 0] }, uUnit: { value: 1 },
    uTime: { value: 0 }, uMouse: { value: [0, 0] }, uRise: { value: 0 },
    uFront: { value: -1000 }, uLight: { value: 0 },
    uFrom: { value: rgb(colour) }, uTo: { value: rgb(colour) },
    uDpr: { value: 1 }, uGround: { value: rgb('#111318') }, uLane: { value: rgb('#1e222b') },
  };
  const program = new Program(gl, { vertex, fragment, uniforms: u, depthTest: false, depthWrite: false });
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

  const outer = host.querySelector<HTMLElement>('.bend i:nth-of-type(1)')!;
  const inner = host.querySelector<HTMLElement>('.bend i:nth-of-type(5)')!;
  let quality = isTouch() ? 0.8 : 1;
  let W = 1, H = 1;
  let range = [-200, 200];

  const resize = () => {
    W = host.clientWidth; H = host.clientHeight;
    renderer.dpr = Math.min(devicePixelRatio, 1.75) * quality;
    renderer.setSize(W, H);
    canvas.style.width = canvas.style.height = '100%';
    const unit = (outer.offsetWidth - inner.offsetWidth) / (RADII.corner - RADII.r1);
    const cx = outer.offsetWidth - RADII.corner * unit;
    const cy = outer.offsetHeight - RADII.corner * unit;
    u.uRes.value = [W, H]; u.uCenter.value = [cx, cy]; u.uUnit.value = unit; u.uDpr.value = renderer.dpr;
    range = [-cx / unit - 8, 48 * 1.5708 + cy / unit + 60];
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  const aim = { x: 0, y: 0 };
  const move = (e: PointerEvent) => { aim.x = e.clientX / innerWidth - 0.5; aim.y = e.clientY / innerHeight - 0.5; };
  const offScroll = isTouch() ? onScroll(({ velocity }) => { aim.y = gsap.utils.clamp(-0.5, 0.5, velocity / 40); }) : () => {};
  if (!isTouch()) addEventListener('pointermove', move, { passive: true });

  // Keep the frame rate: if frames run long, render fewer pixels.
  let slow = 0, seen = 0, active = false;
  const tick = (time: number, delta: number) => {
    const k = 1 - Math.pow(0.95, gsap.ticker.deltaRatio());
    if (isTouch()) aim.y *= 0.94;
    u.uMouse.value = [u.uMouse.value[0] + (aim.x - u.uMouse.value[0]) * k, u.uMouse.value[1] + (aim.y - u.uMouse.value[1]) * k];
    u.uTime.value = time;
    renderer.render({ scene: mesh });
    seen++;
    if (seen > 20 && delta < 250) slow = slow * 0.95 + delta * 0.05;
    if (seen > 70 && slow > 21 && quality > 0.4) { quality *= 0.75; seen = 0; slow = 0; resize(); }
  };
  const setActive = (on: boolean) => {
    if (on === active) return;
    active = on;
    if (on) gsap.ticker.add(tick); else gsap.ticker.remove(tick);
  };

  let run: gsap.core.Timeline | null = null;
  const repaint = (next: string, duration = 2.6) => {
    run?.progress(1).kill();
    u.uFrom.value = u.uTo.value;
    u.uTo.value = rgb(next);
    u.uFront.value = range[0];
    run = gsap.timeline()
      .to(u.uFront, { value: range[1], duration, ease: 'power2.inOut' }, 0)
      .fromTo(u.uLight, { value: 0 }, { value: 1, duration: duration * 0.18, ease: ease.soft }, 0)
      .to(u.uLight, { value: 0, duration: duration * 0.3, ease: 'power1.in' }, duration * 0.72);
  };

  renderer.render({ scene: mesh });
  gsap.to(canvas, { opacity: 1, duration: 0.5, ease: 'none' });
  gsap.to(u.uRise, { value: 1, duration: 2.2, ease: ease.bend, delay: 0.1 });

  return {
    repaint, setActive,
    destroy() {
      setActive(false);
      run?.kill();
      gsap.killTweensOf([u.uRise, canvas]);
      ro.disconnect(); offScroll();
      removeEventListener('pointermove', move);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
