// Everything on a page is a whole number of cells (--u, see styles/grid.css). Widths are, by themselves. Heights depend on
// text. So a text that ends somewhere in a cell gets the rest of that cell, and what has an edge starts on a line.
export const cellSize = () => document.documentElement.clientWidth / Number(getComputedStyle(document.documentElement).getPropertyValue('--cols'));

/** Texts, and boxes that are as high as their text. */
const WHOLE = '[data-cells], .stage, .way, .part p, .about__info, .services__details, .faq__q button, .end__foot, .card__text, .legal__text > p';
/** What has an edge, and is not always the first thing in its part of the page. */
const EDGES = '.g .btn, .service__image, .ways__cards, .about__cards, .faq__list, .process__list, .part__view, .contact__card, .services__body';

/** How far down it still is while its page opens. It counts as if it were in its place. */
const onItsWay = (el: Element) => {
  const moving = el.closest('.mount-block');
  return moving ? new DOMMatrixReadOnly(getComputedStyle(moving).transform).m42 : 0;
};
const next = (px: number, u: number) => Math.ceil(px / u - 0.005) * u;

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
    edges.forEach((el) => { el.style.marginTop = ''; });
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
  const again = () => { if (innerWidth === width) return; width = innerWidth; clearTimeout(rest); rest = window.setTimeout(all, 120); };
  document.fonts?.ready.then(() => { if (here) all(); });
  addEventListener('resize', again);
  return () => { here = false; clearTimeout(rest); removeEventListener('resize', again); };
}
