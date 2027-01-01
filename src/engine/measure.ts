// The hand of someone who draws a page. Under a mouse a word of a title gets a frame with its real width, and the pointer is a cross that
// says where it is. A button gets its corners and its size. A title that scrolls in is measured once.
// It all lies on one layer of its own over the page, so no title is cut into pieces for it. The look is in styles/measure.css.
import { gsap } from 'gsap';
import { isCalm } from './calm';
import { canHover, prefersReducedMotion } from './env';

const TITLES = '.x-xxl, .x-xl, .x-l, .x-lead, .x-m';
const TAKEN = 'a, button, label, input, textarea, .nav'; // they answer in their own way
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

let layer: HTMLElement | null = null;

const make = (className: string, parts: string[] = []) => {
  const el = document.createElement('div');
  el.className = className;
  el.append(...parts.map((part) => { const piece = document.createElement('i'); piece.className = part; return piece; }));
  return el;
};
const place = (el: HTMLElement, box: { left: number; top: number; width: number; height: number }) => {
  el.style.transform = `translate(${box.left + scrollX}px, ${box.top + scrollY}px)`;
  el.style.width = `${box.width}px`;
  el.style.height = `${box.height}px`;
};
const show = (el: HTMLElement, on: boolean) => { el.style.visibility = on ? 'visible' : ''; };

/** The words of a title, each as a range of its text. A word may run through several elements: "site" and its blue dot. */
function wordsOf(title: Element) {
  const texts: [Text, number][] = [], walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  let all = '';
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) { texts.push([node, all.length]); all += node.data; }
  const spot = (at: number): [Text, number] => { const [node, from] = texts.filter(([, start]) => start <= at).pop()!; return [node, at - from]; };
  return [...all.matchAll(/\S+/g)].map((word) => {
    const range = document.createRange(), [last, end] = spot(word.index + word[0].length - 1);
    range.setStart(...spot(word.index));
    range.setEnd(last, end + 1);
    return range;
  });
}

const holds = (box: DOMRect, x: number, y: number) => box.width > 0 && x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;

/** Runs for one page. A finger has no use for it. */
export function measure() {
  if (!canHover()) return;
  const still = prefersReducedMotion();
  const frame = make('measure__word', ['t', 'r', 'b', 'l', 'tl', 'tr', 'bl', 'br', 'say']);
  const corners = make('measure__box', ['tl', 'tr', 'bl', 'br', 'say']);
  const where = make('measure__where');
  const root = make('measure');
  root.setAttribute('aria-hidden', 'true');
  root.append(frame, corners, where);
  document.body.append(root);
  layer = root;

  let x = -1, y = -1, under: Element | null = null, word: Range | null = null, button: Element | null = null, waiting = false;

  const draw = (el: HTMLElement) => {
    if (still) return;
    el.querySelectorAll('i').forEach((piece) => {
      const from = piece.className === 'say' ? { opacity: 0 } : { transform: /^[tb]$/.test(piece.className) ? 'scaleX(0)' : /^[lr]$/.test(piece.className) ? 'scaleY(0)' : 'scale(0)' };
      piece.animate([from, {}], { duration: 260, easing: EASE });
    });
  };
  const colour = (range: Range | null) => {
    if (!('highlights' in CSS)) return; // an older browser shows the frame alone
    CSS.highlights.delete('word');
    CSS.highlights.delete('word-on-blue');
    if (range) CSS.highlights.set(range.startContainer.parentElement?.closest('.c-blue') ? 'word-on-blue' : 'word', new Highlight(range));
  };
  const pick = (next: Range | null) => {
    word = next;
    colour(next);
    show(frame, !!next);
    if (!next) return;
    const box = next.getBoundingClientRect();
    place(frame, box);
    frame.lastElementChild!.textContent = `W ${Math.round(box.width)}`;
    draw(frame);
  };
  const mark = (next: Element | null) => {
    button = next;
    corners.classList.toggle('is-on', !!next);
    corners.classList.remove('is-pressed');
    if (!next) return;
    const box = next.getBoundingClientRect();
    place(corners, box);
    corners.lastElementChild!.textContent = `${Math.round(box.width)} × ${Math.round(box.height)}`;
    draw(corners);
  };

  const look = () => {
    waiting = false;
    const target = under?.isConnected ? under : null;
    const press = target?.closest('.btn:not(.nav *)') ?? null;
    if (press !== button) mark(press);
    const card = target?.closest('.next__card'); // a link, and its name is measured as long as the pointer is anywhere on it
    const title = card ? card.querySelector('.x-l') : target && !target.closest(TAKEN) ? target.closest(TITLES) : null;
    const ready = title && !title.querySelector('.line-mask') ? title : null; // its lines still rise
    const same = !!word && !!ready?.contains(word.startContainer) && (!!card || holds(word.getBoundingClientRect(), x, y));
    const whole = () => { const range = document.createRange(); range.selectNodeContents(ready!); return range; };
    const next = same ? word : card && ready ? whole() : ready ? wordsOf(ready).find((range) => holds(range.getBoundingClientRect(), x, y)) ?? null : null;
    if (next !== word) pick(next);
    show(where, !!ready && !next); // on a word its frame speaks, and this would lie on the letters
    if (ready && !next) {
      const left = x > innerWidth - 180;
      where.textContent = `X ${String(Math.round(x + scrollX)).padStart(4, '0')} Y ${String(Math.round(y + scrollY)).padStart(4, '0')}`;
      where.style.transform = `translate(${x + scrollX + (left ? -16 : 16)}px, ${y + scrollY + 14}px)${left ? ' translateX(-100%)' : ''}`;
    }
  };
  const soon = () => { if (!waiting) { waiting = true; gsap.ticker.add(look, true); } };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY; under = e.target as Element;
    soon();
  };
  const press = (e: PointerEvent) => { corners.classList.toggle('is-pressed', e.type === 'pointerdown' && !!button); };
  const scroll = () => { if (x >= 0) { under = document.elementFromPoint(x, y); soon(); } }; // the page moves under a mouse that rests
  const gone = () => { x = -1; under = null; soon(); };
  const size = () => { pick(null); mark(null); };

  document.addEventListener('pointermove', move, { passive: true });
  ['pointerdown', 'pointerup', 'pointercancel'].forEach((name) => document.addEventListener(name, press as EventListener, { passive: true }));
  document.documentElement.addEventListener('pointerleave', gone);
  addEventListener('scroll', scroll, { passive: true });
  addEventListener('resize', size);
  return () => {
    document.removeEventListener('pointermove', move);
    ['pointerdown', 'pointerup', 'pointercancel'].forEach((name) => document.removeEventListener(name, press as EventListener));
    document.documentElement.removeEventListener('pointerleave', gone);
    removeEventListener('scroll', scroll);
    removeEventListener('resize', size);
    gsap.ticker.remove(look);
    colour(null);
    root.remove();
    if (layer === root) layer = null;
  };
}

/** The lines of a drawing around the tile of a title that has just come in: how wide, how high. Then they go. */
export function dimension(title: Element) {
  const tile = title.closest('.tile--fit');
  if (!layer || !tile || isCalm() || innerWidth < 1200) return;
  const box = tile.getBoundingClientRect(), lines = make('measure__size', ['wide', 'high']);
  place(lines, box);
  const [wide, high] = lines.children as unknown as HTMLElement[];
  [[wide, box.width], [high, box.height]].forEach(([line, size]) => { const say = document.createElement('b'); say.textContent = String(Math.round(size as number)); (line as HTMLElement).append(document.createElement('u'), say); });
  layer.append(lines);
  gsap.timeline({ onComplete: () => lines.remove() })
    .from(wide.firstElementChild, { scaleX: 0, duration: 0.8, ease: 'expo.out' }, 0.15)
    .from(high.firstElementChild, { scaleY: 0, duration: 0.8, ease: 'expo.out' }, 0.25)
    .from(lines.querySelectorAll('b'), { opacity: 0, duration: 0.3 }, 0.5)
    .to(lines, { opacity: 0, duration: 0.5 }, 2.1);
}
