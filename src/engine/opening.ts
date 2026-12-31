// The first moment of a visit, once in a tab. The grid is drawn, the symbol turns its corner and a row of cells fills up, all of it
// before this script is here: that part is CSS (styles/opening.css) and a few lines in the head (app/RootShell.tsx).
// This is the way out. When the page is ready the symbol goes to its place in the menu, and the cells open from where it stood,
// the same movement as a page change. Whoever clicks, scrolls or presses a key gets the page at once.
// If this script never comes, the head takes the opening away by itself.
import { gsap } from 'gsap';
import { cellSize } from './cells';
import { cover, nearly, uncover } from './turn';

const AT_LEAST = 1150; // milliseconds until the symbol is nearly drawn
const PATIENCE = 1500; // and how long the pictures of the first window may take
const root = () => document.documentElement;
const wait = (ms: number) => new Promise<void>((done) => { setTimeout(done, ms); });
const frame = () => new Promise(requestAnimationFrame);

/** `start` begins the page. It runs while the opening still covers everything, because measuring a page takes a moment. */
export async function opening(start: () => void) {
  const stage = document.getElementById('opening'), symbol = stage?.querySelector('svg');
  if (!stage || !symbol || !root().classList.contains('is-opening')) return start();
  clearTimeout(Number(root().dataset.opening));

  let hurry = () => {}, hurried = false;
  const asked = new Promise<void>((done) => { hurry = () => { hurried = true; done(); }; });
  const still = (e: Event) => { if (e.cancelable) e.preventDefault(); hurry(); };
  const tell = ['pointerdown', 'keydown'];
  tell.forEach((name) => addEventListener(name, hurry));
  addEventListener('wheel', still, { passive: false });

  const seen = performance.getEntriesByType('paint')[0]?.startTime ?? 0;
  await Promise.race([Promise.all([wait(AT_LEAST - performance.now() + seen), nearly(PATIENCE)]), asked]);

  root().dataset.opening = 'ready'; // the head stops counting
  const cols = Math.round(root().clientWidth / cellSize()), number = stage.querySelector('.opening__number')!;
  const count = { part: Number(number.textContent) / 100 };
  await gsap.to(count, { part: 1, duration: hurried ? 0.1 : 0.35, ease: 'sine.out', onUpdate: () => {
    stage.style.setProperty('--n', String(Math.min(cols - 1, Math.floor(count.part * cols))));
    number.textContent = String(Math.round(count.part * 100));
  } });

  // The place of the symbol in the menu, which still waits above the window.
  const place = document.querySelector('.nav__symbol svg'), above = place?.closest('.nav__logo');
  const from = symbol.getBoundingClientRect(), to = place?.getBoundingClientRect();
  const lift = above ? new DOMMatrixReadOnly(getComputedStyle(above).transform).m42 : 0;
  cover({ x: from.left + from.width / 2, y: from.top + from.height / 2 });
  start();
  await frame();
  await frame();

  tell.forEach((name) => removeEventListener(name, hurry));
  removeEventListener('wheel', still);
  root().classList.replace('is-opening', 'is-entering'); // the menu comes down, and the title of the page rises
  const out = gsap.timeline();
  out.to(stage.querySelectorAll('.opening__ground, .opening__row'), { autoAlpha: 0, duration: 0.2, ease: 'none' }, 0);
  if (to) out.to(symbol, { x: to.left - from.left, y: to.top - lift - from.top, scale: to.width / from.width, transformOrigin: '0 0', duration: 0.85, ease: 'expo.inOut' }, 0);
  await Promise.all([out, uncover()]);
  root().classList.remove('is-entering');
}
