// Paints the moving card backgrounds. One hidden WebGL canvas draws every card in turn and the
// picture is copied to the card's own canvas, so a page never needs more than one WebGL context.
// Without WebGL nothing is drawn and the cards keep their CSS gradient.
import { gsap } from 'gsap';
import { prefersReducedMotion } from '@/engine';
import { cards as pictures, vertex } from './glsl';

const LONG = 480; // the longest side of a picture in pixels, CSS scales it to the card
const FRAME = 1 / 31; // seconds between two frames, so every second one on a 60 Hz screen
const NEAR = '160px'; // cards this close to the screen are drawn too

type Card = { canvas: HTMLCanvasElement; pen: CanvasRenderingContext2D; index: number; width: number; height: number; near: boolean; shown: boolean };
type Program = { id: WebGLProgram; state: 'compiling' | 'ready' | 'broken'; aspect: WebGLUniformLocation | null; time: WebGLUniformLocation | null };

function createPainter() {
  let still = prefersReducedMotion(); // one picture for each card, no movement
  const cards = new Map<Element, Card>();
  const programs: Program[] = [];
  const sheet = document.createElement('canvas');
  let gl: WebGLRenderingContext | null | undefined;
  let parallel: { COMPLETION_STATUS_KHR: number } | null = null;
  let lost = false, running = false;
  let clock = 0, waited = 0;

  /** The context is made when the first card needs it, and set up again after it was lost. */
  const setUp = () => {
    if (gl === undefined) {
      sheet.width = sheet.height = LONG;
      const options: WebGLContextAttributes = { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' };
      gl = sheet.getContext('webgl', { ...options, failIfMajorPerformanceCaveat: true });
      // Without a graphics card every frame is slow, so the pictures stand still.
      if (!gl) { gl = sheet.getContext('webgl', options); still = true; }
    }
    if (!gl) return;
    parallel = gl.getExtension('KHR_parallel_shader_compile');
    // One triangle that covers the whole picture.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  };

  const compile = (gl: WebGLRenderingContext, index: number): Program => {
    const id = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, pictures[index]]] as const) {
      const shader = gl.createShader(type);
      if (!shader) continue;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(id, shader);
      gl.deleteShader(shader);
    }
    gl.bindAttribLocation(id, 0, 'corner');
    gl.linkProgram(id);
    return { id, state: 'compiling', aspect: null, time: null };
  };

  /** The program of a card, or nothing while the browser still compiles it. */
  const programFor = (gl: WebGLRenderingContext, index: number) => {
    const program = (programs[index] ??= compile(gl, index));
    if (program.state === 'compiling') {
      if (parallel && !gl.getProgramParameter(program.id, parallel.COMPLETION_STATUS_KHR)) return;
      program.state = gl.getProgramParameter(program.id, gl.LINK_STATUS) ? 'ready' : 'broken';
      program.aspect = gl.getUniformLocation(program.id, 'aspect');
      program.time = gl.getUniformLocation(program.id, 'time');
    }
    if (program.state === 'ready') return program;
  };

  const draw = (gl: WebGLRenderingContext, card: Card) => {
    const program = programFor(gl, card.index);
    if (!program) return;
    const { canvas, pen, width, height } = card;
    gl.viewport(0, LONG - height, width, height);
    gl.useProgram(program.id);
    gl.uniform1f(program.aspect, width / height);
    gl.uniform1f(program.time, clock);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    pen.drawImage(sheet, 0, 0, width, height, 0, 0, width, height);
    if (card.shown) return;
    card.shown = true;
    if (!still) canvas.animate({ opacity: [0, 1] }, { duration: 900, easing: 'ease-out' });
  };

  const isDue = ({ canvas, index, width, height, near, shown }: Card) =>
    near && width > 0 && programs[index]?.state !== 'broken' && !(still && shown && canvas.width === width && canvas.height === height);

  const tick = (_: number, ms: number) => {
    waited += Math.min(ms / 1000, 0.1);
    if (waited < FRAME || document.hidden) return;
    clock += waited;
    waited = 0;
    const due = [...cards.values()].filter(isDue);
    if (!gl || lost || !due.length) { rest(); return; }
    for (const card of due) draw(gl, card);
  };
  const rest = () => { gsap.ticker.remove(tick); running = false; };
  const wake = () => {
    if (running || lost || gl === null || ![...cards.values()].some(isDue)) return;
    if (!gl) setUp();
    if (!gl) return;
    running = true;
    gsap.ticker.add(tick);
  };

  const onLost = (e: Event) => { e.preventDefault(); lost = true; programs.length = 0; };
  const onRestored = () => { lost = false; setUp(); wake(); };
  sheet.addEventListener('webglcontextlost', onLost);
  sheet.addEventListener('webglcontextrestored', onRestored);

  // scrollMargin does the same as rootMargin for the row, which scrolls sideways.
  const margins: IntersectionObserverInit & { scrollMargin: string } = { rootMargin: NEAR, scrollMargin: NEAR };
  const sight = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) { const card = cards.get(target); if (card) card.near = isIntersecting; }
    wake();
  }, margins);
  const size = new ResizeObserver((entries) => {
    for (const { target, contentRect: { width, height } } of entries) {
      const card = cards.get(target), scale = LONG / Math.max(width, height, 1);
      if (card) { card.width = Math.round(width * scale); card.height = Math.round(height * scale); }
    }
    wake();
  });

  return {
    add(canvas: HTMLCanvasElement, index: number) {
      const pen = canvas.getContext('2d');
      if (!pen || !pictures[index]) return;
      cards.set(canvas, { canvas, pen, index, width: 0, height: 0, near: false, shown: false });
      sight.observe(canvas);
      size.observe(canvas);
    },
    /** Returns true when no card is left. */
    remove(canvas: HTMLCanvasElement) {
      cards.delete(canvas);
      sight.unobserve(canvas);
      size.unobserve(canvas);
      return cards.size === 0;
    },
    stop() {
      rest();
      sight.disconnect();
      size.disconnect();
      sheet.removeEventListener('webglcontextlost', onLost);
      sheet.removeEventListener('webglcontextrestored', onRestored);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}

let painter: ReturnType<typeof createPainter> | undefined;

/** Keeps picture number `index` moving on a canvas while it is on screen. Returns the clean-up. */
export function paint(canvas: HTMLCanvasElement, index: number) {
  const mine = (painter ??= createPainter());
  mine.add(canvas, index);
  return () => {
    if (!mine.remove(canvas)) return;
    mine.stop();
    if (painter === mine) painter = undefined;
  };
}
