// A page change, and the only large movement of the site: the cells of the grid close over the page, in a wave
// from the place that was clicked, and open again on the next one. Each cell closes and opens with one round corner.
// The menu is the same grid while it is closed (`closeGrid`), so a page chosen there only has to open.
//
// The next page loads while the cells close. React has it ready and waits at the gate (`hold`, see next.tsx).
// Once every cell is closed the two change places, unseen, and the next page is complete when it can be seen.
// It is one canvas, drawn the same way in every browser. With reduced motion it is a fade.
import { gsap } from 'gsap';
import { isCalm } from './calm';
import { cellSize, columns, gutter } from './cells';
import { prefersReducedMotion } from './env';
import { holdHeight } from './scroll';

const CLOSE = { spread: 0.34, cell: 0.24 }; // seconds: how long the wave travels, and how long one cell takes
const OPEN = { spread: 0.38, cell: 0.34 };
const WORDS = 240; // milliseconds that the words of an open menu need to go, see .menu in styles/menu.css
const INK = '#111318', LINE = 'rgba(241, 242, 245, 0.09)', BLUE = '#8aa4ff';

export type Point = { x: number; y: number };
interface Change { from: string; before: () => void; gate: Promise<void>; open: () => void; opened: boolean; begun: boolean; closed: Promise<void> }

let now: Change | undefined;
let from: Point = { x: 0, y: 0 };
let time = 0; // where the closing is, in seconds. At its end every cell is closed
let moving: gsap.core.Tween | undefined;
let settle: (() => void) | undefined;
let slow = 0;

const page = () => document.documentElement;
const curtain = () => document.getElementById('curtain') as HTMLCanvasElement | null; // gone when the site broke, and only the page that says so is left
const whole = (of: typeof CLOSE) => of.spread + of.cell;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const soft = (n: number) => 1 - (1 - clamp(n)) ** 3;
const loading = (on: boolean) => { clearTimeout(slow); if (on) slow = window.setTimeout(() => page().classList.add('is-loading'), 700); else page().classList.remove('is-loading'); };

interface Cell { box: number[]; right: boolean; down: boolean; part: number }

/** The part of a cell that is closed or open: it grows out of the corner nearest to the click, with one round corner until it fills the cell. `edge`: only the two sides that move. */
function corner(pen: CanvasRenderingContext2D, { box: [x, y, w, h], right, down, part }: Cell, edge = false) {
  if (part <= 0) return;
  if (part >= 1) { if (!edge) pen.rect(x, y, w, h); return; }
  const x0 = right ? x : x + w, y0 = down ? y : y + h;
  const x1 = x0 + (right ? 1 : -1) * w * part, y1 = y0 + (down ? 1 : -1) * h * part, r = Math.min(w, h) * part * (1 - part * part);
  if (edge) pen.moveTo(x1, y0);
  else { pen.moveTo(x0, y0); pen.lineTo(x1, y0); }
  pen.arcTo(x1, y1, x0, y1, r);
  pen.lineTo(x0, y1);
  if (!edge) pen.closePath();
}

function draw(at: number, opening: boolean) {
  const sheet = curtain(), pen = sheet?.getContext('2d');
  if (!sheet || !pen) return;
  const dots = isCalm() ? 1 : Math.min(2, devicePixelRatio), wide = page().clientWidth, tall = sheet.clientHeight, u = cellSize(), side = gutter();
  if (sheet.width !== Math.round(wide * dots) || sheet.height !== Math.round(tall * dots)) { sheet.width = Math.round(wide * dots); sheet.height = Math.round(tall * dots); sheet.style.width = `${wide}px`; }
  const more = side ? 1 : 0, cols = columns(), rows = Math.ceil(tall / u), // where there is a margin, a part of one more cell stands in it
     of = opening ? OPEN : CLOSE, line = Math.max(1, Math.round(dots)), arm = Math.round(3.5 * dots);
  const edge = (n: number) => Math.round(n * u * dots), across = (n: number) => edge(n + side / u); // whole pixels, or a hair of the page shows between two cells
  const far = Math.max(...[0, wide].flatMap((x) => [0, tall].map((y) => Math.hypot(x - from.x, y - from.y))));
  const cells: Cell[] = [];
  for (let r = 0; r < rows; r++) for (let c = -more; c < cols + more; c++) {
    const x = side + (c + 0.5) * u, y = (r + 0.5) * u;
    cells.push({
      box: [across(c), edge(r), across(c + 1) - across(c), edge(r + 1) - edge(r)], right: x >= from.x, down: y >= from.y,
      part: soft((at - (Math.hypot(x - from.x, y - from.y) / far) * of.spread) / of.cell),
    });
  }
  const fill = (colour: string, add: (cell: Cell) => void) => { pen.beginPath(); cells.forEach(add); pen.fillStyle = colour; pen.fill(); };
  const shut = ({ part }: Cell) => (opening ? part <= 0 : part >= 1);
  pen.clearRect(0, 0, sheet.width, sheet.height);
  fill(INK, (cell) => { if (!opening) corner(pen, cell); else if (cell.part < 1) pen.rect(cell.box[0], cell.box[1], cell.box[2], cell.box[3]); });
  fill(LINE, (cell) => { if (shut(cell)) { const [x, y, w, h] = cell.box; pen.rect(x, y, w, line); pen.rect(x, y + line, line, h - line); } });
  if (opening) {
    pen.globalCompositeOperation = 'destination-out';
    fill('#000', (cell) => { if (cell.part < 1) corner(pen, cell); });
    pen.globalCompositeOperation = 'source-over';
  }
  pen.beginPath();
  cells.forEach((cell) => corner(pen, cell, true));
  pen.strokeStyle = BLUE;
  pen.lineWidth = line;
  pen.stroke();
  fill(BLUE, (cell) => { if (shut(cell)) { const [x, y] = cell.box; pen.rect(x - arm, y, 2 * arm + line, line); pen.rect(x, y - arm, line, 2 * arm + line); } });
}

/** Whatever moves stops where it is, and nobody waits for it any more. */
function halt() {
  moving?.kill();
  moving = undefined;
  settle?.();
  settle = undefined;
}

function move(seconds: number, to: number, start: number, opening: boolean) {
  halt();
  const sheet = curtain(), way = { at: start };
  if (!sheet) return Promise.resolve();
  const plain = prefersReducedMotion();
  if (plain) { draw(whole(CLOSE), false); gsap.set(sheet, { autoAlpha: clamp(start / whole(CLOSE)) }); }
  else { draw(start, opening); gsap.set(sheet, { autoAlpha: 1 }); }
  return new Promise<void>((done) => {
    settle = done;
    moving = plain
      ? gsap.to(sheet, { autoAlpha: to > start !== opening ? 1 : 0, duration: 0.2, onComplete: halt })
      : gsap.to(way, { at: to, duration: seconds, ease: 'none', onUpdate: () => { if (!opening) time = way.at; draw(way.at, opening); }, onComplete: () => { if (!opening) time = to; halt(); } }); // a tween ends a hair beside its number
  });
}

/** Every cell of the window closes, beginning where someone clicked. */
export function closeGrid(point: Point) {
  const end = whole(CLOSE);
  if (time >= end) { from = point; return Promise.resolve(); } // the menu is open: the next page opens from the link in it
  if (!time) from = point;
  const start = time;
  if (prefersReducedMotion()) time = end;
  return move(end - start, end, start, false);
}

/** The menu closes, and the page that was open is there again: the same way back. */
export async function openGrid() {
  if (!time || now) return; // a page was chosen, and the cells open on that one
  const start = time;
  if (prefersReducedMotion()) { time = 0; await gsap.to(curtain(), { autoAlpha: 0, duration: 0.2, overwrite: true }); return; }
  await move(start * 0.8, 0, start, false);
  if (!time) hide();
}

/** The window changes its size while the menu is open. */
export function keepGrid() {
  if (time >= whole(CLOSE) && !moving) draw(time, false);
}

function hide() {
  halt();
  time = 0;
  const sheet = curtain();
  if (!sheet) return;
  gsap.killTweensOf(sheet);
  gsap.set(sheet, { autoAlpha: 0 });
}

/** Someone goes to another page. `before` runs right before the old page leaves, when it cannot be seen any more. */
export function announce(origin: string, before: () => void, point: Point) {
  if (now) finish(true);
  let open = () => {};
  const gate = new Promise<void>((done) => { open = done; });
  page().classList.add('is-turning');
  const words = time >= whole(CLOSE) ? new Promise<void>((done) => { setTimeout(done, WORDS); }) : undefined;
  now = { from: origin, before, gate, open, opened: false, begun: false, closed: closeGrid(point).then(() => words) };
  loading(true);
}

/** While React prepares a page: what it has to wait for, if anything. */
export function hold(pathname: string) {
  const change = now;
  if (!change || change.opened || pathname === change.from) return;
  if (!change.begun) {
    change.begun = true;
    queueMicrotask(async () => {
      await change.closed;
      if (change !== now) return; // "back" was faster
      loading(false);
      holdHeight(true);
      change.before();
      change.opened = true;
      change.open();
    });
  }
  return change.gate;
}

/** The pictures that a page opens with get a moment to be there when it can be seen. */
export async function nearly(patience = 150) {
  const seen = [...document.querySelectorAll<HTMLImageElement>('#main img')].filter((image) => image.getBoundingClientRect().top + scrollY < innerHeight);
  if (seen.length) await Promise.race([Promise.allSettled(seen.map((image) => image.decode())), new Promise((done) => setTimeout(done, patience))]);
}

/** The next page is in place, and the cells open on it. Ends when all of it can be seen. */
export async function land() {
  now = undefined;
  loading(false);
  if (time) {
    time = 0;
    if (prefersReducedMotion()) await gsap.to(curtain(), { autoAlpha: 0, duration: 0.2, overwrite: true });
    else await move(whole(OPEN), whole(OPEN), 0, true);
  }
  if (now) return;
  hide();
  page().classList.remove('is-turning');
}

/** The first page of a visit: every cell is closed, around the place where they will open. */
export function cover(point: Point) {
  from = point;
  draw(0, true);
  gsap.set(curtain(), { autoAlpha: 1 });
}

/** And they open, a little slower than between two pages: this one is an entrance. */
export async function uncover() {
  await move(whole(OPEN) * 1.35, whole(OPEN), 0, true);
  if (!now) hide();
}

/** From a page that stands outside the site, the 404 of an unknown address: the cells close and the browser loads the next page. */
export async function goAway(href: string, point: Point) {
  loading(true);
  await closeGrid(point);
  location.href = href;
}

/** Someone already goes on, or back: whatever still moves is at its end now. `on`: to another page, so the cells stay as they are. */
export function finish(on = false) {
  now?.open(); // or React would wait for a gate that nobody opens
  now = undefined;
  loading(false);
  holdHeight(false);
  if (on) return;
  page().classList.remove('is-turning');
  hide();
}
