// Everything on a page is a whole number of cells (--u, see styles/grid.css). Widths are, by themselves. Heights depend on
// text. So a tile that ends somewhere in a cell gets the rest of that cell, and what has an edge starts on a line.
const number = (name: string) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
/** The cells of a row, and the margin beside them: a phone has one, see grid.css. */
export const columns = () => number('--cols');
export const gutter = () => number('--gutter');
export const cellSize = () => (document.documentElement.clientWidth - 2 * gutter()) / columns();

/** Boxes that are as high as their text. */
const WHOLE = '[data-cells], .tile, .way, .build__text, .about__info, .faq__q button, .faq__words, .card__text, .contact__facts > div, .need, .form__pace';
/** Boxes that are as wide as their text too. */
const FIT = '.tile--fit';
/** What has an edge, and is not always the first thing in its part of the page. */
const EDGES = '.g .btn, .service__image, .ways__cards, .builds__list, .about__cards, .faq__list, .process__list, .part__view, .contact__card';

/** How far down it still is while its page opens. It counts as if it were in its place. */
const onItsWay = (el: Element) => {
  const moving = el.closest('.mount-block');
  return moving ? new DOMMatrixReadOnly(getComputedStyle(moving).transform).m42 : 0;
};
/** The next line of the grid. Chrome rounds every line of a rising title to whole pixels: a hair more than a cell is still that cell. */
const next = (px: number, u: number) => Math.ceil(px / u - 0.03) * u;

/** How wide a tile has to be for its longest line. A tile whose title wraps is otherwise as wide as it may be. */
const writtenWidth = (el: HTMLElement) => {
  const range = document.createRange(), texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let right = 0; // the texts only: a title is a block, and as wide as its tile
  while (texts.nextNode()) { range.selectNodeContents(texts.currentNode); for (const box of range.getClientRects()) right = Math.max(right, box.right); }
  return right - el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingRight);
};

export function wholeCells() {
  const whole = (selector: string, u: number) => {
    const all = [...document.querySelectorAll<HTMLElement>(selector)];
    const heights = all.map((el) => next(el.getBoundingClientRect().height, u));
    all.forEach((el, i) => { el.style.minHeight = `${heights[i]}px`; });
  };
  const all = () => {
    const u = cellSize();
    const edges = [...document.querySelectorAll<HTMLElement>(EDGES)];
    document.querySelectorAll<HTMLElement>(`${WHOLE}, .g`).forEach((el) => { el.style.minHeight = ''; });
    const fits = [...document.querySelectorAll<HTMLElement>(FIT)];
    fits.forEach((el) => { el.style.width = ''; });
    edges.forEach((el) => { el.style.marginTop = ''; });
    const widths = fits.map((el) => Math.ceil(writtenWidth(el) / u + 0.1) * u); // a little air, or the full stop stands on the line. No wider than max-width
    fits.forEach((el, i) => { el.style.width = `${widths[i]}px`; });
    whole(WHOLE, u);
    // One after another, because each one moves those below it.
    for (const el of edges) {
      const part = el.closest('.g');
      if (!part || !el.offsetWidth) continue;
      const top = el.getBoundingClientRect().top - part.getBoundingClientRect().top - onItsWay(el);
      const rest = next(top, u) - top;
      if (rest > 0.5) el.style.marginTop = `${parseFloat(getComputedStyle(el).marginTop) + rest}px`;
    }
    whole('.g', u);
  };
  all();
  let width = innerWidth, here = true, rest = 0;
  // Once the window rests: measuring every text at each step of the way made an old computer stutter. ScrollTrigger measures after 200.
  const soon = (wait: number) => { clearTimeout(rest); rest = window.setTimeout(all, wait); };
  const again = () => { if (innerWidth === width) return; width = innerWidth; soon(120); };
  // A text can change where it stands: a sentence that is being completed, a message in the form, a translation by the browser.
  // The texts are watched as well as the tiles, because a tile that got its size here does not shrink by itself.
  let first = true;
  const changes = new ResizeObserver(() => { if (first) first = false; else soon(60); });
  document.querySelectorAll('.tile, .tile > *, .faq__words > *').forEach((el) => changes.observe(el));
  document.fonts?.ready.then(() => { if (here) all(); });
  addEventListener('resize', again);
  return () => { here = false; changes.disconnect(); clearTimeout(rest); removeEventListener('resize', again); };
}
