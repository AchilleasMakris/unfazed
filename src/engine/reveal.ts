// Declarative motion through data attributes:
//   data-split            headline or paragraph rises line by line behind a mask
//   data-reveal           block settles in from just below
//   data-reveal="bend"    CornerFrame opens from the top left, round the bend
//   data-delay="0.2"      extra delay in seconds
//   data-parallax="0.08"  slow vertical drift inside a frame
// Skipped under reduced motion. CSS keeps content visible without JS.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ease, prefersReducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger, SplitText);

// autoSplit re-splits after a font load or resize. Text that has already revealed must stay
// revealed, so the flag lives outside onSplit.
function splitLines(el: HTMLElement) {
  const delay = parseFloat(el.dataset.delay || '0');
  let done = false;
  SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    autoSplit: true,
    linesClass: 'split-line',
    onSplit(self) {
      gsap.set(el, { visibility: 'visible' });
      if (done) return;
      return gsap.from(self.lines, {
        yPercent: 118, duration: 1.15, stagger: 0.08, ease: ease.out, delay,
        onComplete: () => { done = true; },
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
    },
  });
}

function settle(el: HTMLElement) {
  gsap.set(el, { visibility: 'visible' });
  gsap.fromTo(el, { y: 32, autoAlpha: 0 }, {
    y: 0, autoAlpha: 1, duration: 1.1, ease: ease.out, delay: parseFloat(el.dataset.delay || '0'),
    clearProps: 'transform',
    scrollTrigger: { trigger: el, start: 'top 90%', once: true },
  });
}

function openFrame(el: HTMLElement) {
  gsap.set(el, { visibility: 'visible', '--frame-open': 0, '--media-open': 0 });
  gsap.timeline({ delay: parseFloat(el.dataset.delay || '0'), scrollTrigger: { trigger: el, start: 'top 82%', once: true } })
    .to(el, { '--frame-open': 1, duration: 1.15, ease: ease.bend })
    .to(el, { '--media-open': 1, duration: 1.25, ease: ease.bend }, 0.14);
}

export function initReveals(root: ParentNode = document) {
  if (prefersReducedMotion()) return;
  root.querySelectorAll<HTMLElement>('[data-split]').forEach(splitLines);
  root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => (el.dataset.reveal === 'bend' ? openFrame(el) : settle(el)));
  root.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const amount = parseFloat(el.dataset.parallax || '0.08') * 100;
    gsap.fromTo(el, { yPercent: -amount }, {
      yPercent: amount, ease: 'none',
      scrollTrigger: { trigger: el.parentElement || el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}
