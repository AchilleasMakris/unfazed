'use client';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

/** The plans are asked for a window and a half ahead, and then the drawings on them: on a slow line a card would otherwise open without its plan. */
async function load(list: Element) {
  for (const which of ['.plan > img', '.plan__built > img']) {
    const pictures = [...list.querySelectorAll<HTMLImageElement>(which)];
    pictures.forEach((img) => { img.loading = 'eager'; });
    await Promise.all(pictures.map((img) => img.decode().catch(() => {})));
  }
}

/** A finger cannot point. There, a plan is built as it comes to the middle of the window, and stays built. One drawing moves: the one that is in the middle now. */
export function BuildOnTouch() {
  usePage(() => {
    const list = document.querySelector('.builds__list');
    if (!list) return;
    const ahead = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { ahead.disconnect(); load(list); } }, { rootMargin: '150% 0px' });
    ahead.observe(list);
    return () => ahead.disconnect();
  });
  usePage(() => {
    if (matchMedia('(hover: hover)').matches) return;
    const cards = [...document.querySelectorAll('.build')];
    if (prefersReducedMotion()) { cards.forEach((el) => el.classList.add('is-built')); return; }
    const near = new Set<Element>();
    // Everything above the middle is built, also what a quick finger jumped over.
    const passed = new IntersectionObserver((all) => all.forEach(({ target, isIntersecting }) => { if (isIntersecting) target.classList.add('is-built'); }), { rootMargin: '10000px 0px -50% 0px' });
    const middle = new IntersectionObserver((all) => {
      all.forEach(({ target, isIntersecting }) => { if (isIntersecting) near.add(target); else near.delete(target); });
      const first = cards.find((el) => near.has(el));
      cards.forEach((el) => el.classList.toggle('is-near', el === first));
    }, { rootMargin: '-50% 0px -50% 0px' });
    cards.forEach((el) => { passed.observe(el); middle.observe(el); });
    return () => { passed.disconnect(); middle.disconnect(); };
  });
  return null;
}
