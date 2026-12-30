// How things come in, once each, as they scroll into view. The attribute says how:
//   data-lines   a title or a large sentence: its lines rise out of a clean edge
//   data-settle  a picture: it is there from the start and only settles into its frame (base.css)
//   data-rise    a small card in a row: it fades in and rises a little
// The opening of the first page is CSS (components/OnMount.tsx) and does not wait for this.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger);

const there = (all: Element[]) => { if (all.length) gsap.set(all, { opacity: 1 }); };
const settle = (all: Element[]) => all.forEach((el) => el.setAttribute('data-settled', ''));

/** The lines of a text as the browser broke them. (SplitText measures every word as a block, and then a balanced text breaks elsewhere.) */
function linesOf(el: Element) {
  const words = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), starts: [Node, number][] = [], range = document.createRange();
  let middle = -Infinity;
  for (let node = words.nextNode() as Text | null; node; node = words.nextNode() as Text | null) {
    for (const word of node.data.matchAll(/\S+/g)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + 1);
      const box = range.getBoundingClientRect();
      if (box.top > middle) { starts.push([node, word.index]); middle = box.top + box.height / 2; }
    }
  }
  return starts.map((start, i) => {
    range.setStart(...start);
    if (starts[i + 1]) range.setEnd(...starts[i + 1]); else range.setEnd(el, el.childNodes.length);
    return range.cloneContents();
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
  const lines = waiting('lines'), cards = waiting('rise'), pictures = waiting('settle');

  there([...lines.seen, ...cards.seen]);
  if (pictures.seen.length) {
    document.documentElement.classList.add('is-placing');
    settle(pictures.seen);
    void document.body.offsetWidth; // drawn without a movement
    document.documentElement.classList.remove('is-placing');
  }

  lines.rest.forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => (onScreen(el) ? rise(el) : there([el])) }));
  if (pictures.rest.length) ScrollTrigger.batch(pictures.rest, { start: 'top 92%', once: true, onEnter: settle });
  if (cards.rest.length) ScrollTrigger.batch(cards.rest, {
    start: 'top 92%', once: true,
    onEnter: (group) => {
      const now = group.filter(onScreen);
      there(group.filter((el) => !now.includes(el)));
      if (now.length) gsap.fromTo(now, { opacity: 0, y: '1.75rem' }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'soft', clearProps: 'transform' });
    },
  });
}
