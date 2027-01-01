// How things come in, once each, as they scroll into view. The attribute says how:
//   data-lines   a title or a large sentence: its lines rise out of a clean edge
//   data-settle  a picture: it is there from the start and only settles into its frame (base.css)
//   data-weeks   the bar on the ruler of a stage: it is drawn from the left (grid.css)
//   data-rise    a cell or a card: it opens along a quarter circle from its corner, like the symbol turns (base.css)
// The opening of the first page is CSS (components/OnMount.tsx) and does not wait for this.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './env';
import { dimension } from './measure';

gsap.registerPlugin(ScrollTrigger);

const there = (all: Element[]) => { if (all.length) gsap.set(all, { opacity: 1 }); };
const open = (all: Element[]) => all.forEach((el, i) => { (el as HTMLElement).style.transitionDelay = `${i * 0.07}s`; el.setAttribute('data-risen', ''); });
const shown = (all: Element[]) => all.forEach((el, i) => { (el as HTMLElement).style.transitionDelay = `${i * 0.12}s`; el.setAttribute('data-shown', ''); });
const settle = (all: Element[]) => all.forEach((el) => el.setAttribute('data-settled', ''));

/** The lines of a text as the browser broke them, at a space or after a hyphen. (SplitText measures every word as a block, and then a balanced text breaks elsewhere.) */
function linesOf(el: Element) {
  const words = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), starts: [Node, number][] = [], range = document.createRange();
  let middle = -Infinity;
  for (let node = words.nextNode() as Text | null; node; node = words.nextNode() as Text | null) {
    for (const word of node.data.matchAll(/[^\s\u2060-]*-|[^\s\u2060-]+/g)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + 1);
      const box = range.getBoundingClientRect();
      if (box.top > middle) { starts.push([node, word.index]); middle = box.top + box.height / 2; }
    }
  }
  return starts.map((start, i) => {
    range.setStart(...start);
    if (starts[i + 1]) range.setEnd(...starts[i + 1]); else range.setEnd(el, el.childNodes.length);
    // A line inside one coloured phrase comes without the element that colours it, so that is put around it again.
    let line: Node = range.cloneContents();
    for (let up: Node | null = range.commonAncestorContainer; up && up !== el; up = up.parentNode) {
      if (up.nodeType !== Node.ELEMENT_NODE) continue;
      const around = up.cloneNode(false);
      around.appendChild(line);
      line = around;
    }
    return line;
  });
}

/** Copies of the lines rise, and then the title itself is back: plain text that breaks its lines by itself. */
function rise(el: Element) {
  const title = [...el.childNodes], height = el.getBoundingClientRect().height, copies = linesOf(el);
  const lines = copies.map((copy) => { const line = document.createElement('span'); line.className = 'line'; line.append(copy); return line; });
  el.replaceChildren(...lines.map((line) => { const edge = document.createElement('span'); edge.className = 'line-mask'; edge.append(line); return edge; }));
  // The same height as before, whatever the browser rounds.
  gsap.set(el, { opacity: 1, height });
  const back = () => { move.kill(); removeEventListener('resize', back); el.replaceChildren(...title); gsap.set(el, { clearProps: 'height' }); };
  const move = gsap.from(lines, { yPercent: 125, duration: 0.9, stagger: 0.08, ease: 'expo.out', onComplete: back });
  addEventListener('resize', back);
}

/** `complete`: the page came up on the sheet of a page change, or it comes back. What can be seen already is there and does not play. */
export function initReveals(complete = false) {
  if (prefersReducedMotion()) return;
  const waiting = (name: string) => {
    const all = [...document.querySelectorAll(`[data-${name}]`)];
    const seen = complete ? all.filter((el) => el.getBoundingClientRect().top < innerHeight) : [];
    return { seen, rest: all.filter((el) => !seen.includes(el)) };
  };
  // After a jump down the page, what was passed is simply there, and holds up nothing that can be seen.
  const onScreen = (el: Element) => el.getBoundingClientRect().bottom > 0;
  const lines = waiting('lines'), cards = waiting('rise'), pictures = waiting('settle'), weeks = waiting('weeks');

  there(lines.seen);
  if (pictures.seen.length || cards.seen.length || weeks.seen.length) {
    document.documentElement.classList.add('is-placing');
    settle(pictures.seen);
    weeks.seen.forEach((el) => el.setAttribute('data-shown', ''));
    cards.seen.forEach((el) => el.setAttribute('data-risen', ''));
    void document.body.offsetWidth; // drawn without a movement
    document.documentElement.classList.remove('is-placing');
  }

  lines.rest.forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => { if (!onScreen(el)) { there([el]); return; } rise(el); dimension(el); } }));
  if (weeks.rest.length) ScrollTrigger.batch(weeks.rest, { start: 'top 90%', once: true, onEnter: shown });
  const drawings = pictures.rest.filter((el) => el.matches('.stand')), photos = pictures.rest.filter((el) => !drawings.includes(el));
  if (drawings.length) ScrollTrigger.batch(drawings, { start: 'top 92%', once: true, onEnter: settle });
  // Once a third of it can be seen, or it would be over before anybody looks.
  if (photos.length) ScrollTrigger.batch(photos, { start: (self) => `top+=${Math.round(Math.min((self.trigger as HTMLElement).offsetHeight, innerHeight) * 0.35)} bottom`, once: true, onEnter: settle });
  if (cards.rest.length) ScrollTrigger.batch(cards.rest, { start: 'top 88%', once: true, onEnter: open });
}
