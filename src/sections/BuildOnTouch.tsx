'use client';
import { usePage } from '@/engine/next';

/** The plans are asked for a window and a half ahead, and then the drawings on them: on a slow line a card would otherwise open without its plan. */
async function load(list: Element) {
  for (const which of ['.plan > img', '.plan__built > img']) {
    const pictures = [...list.querySelectorAll<HTMLImageElement>(which)];
    pictures.forEach((img) => { img.loading = 'eager'; });
    await Promise.all(pictures.map((img) => img.decode().catch(() => {})));
  }
}

/** A finger cannot point. There, the plan in the middle of the window is the one that gets built. */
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
    const middle = new IntersectionObserver((all) => all.forEach(({ target, isIntersecting }) => target.classList.toggle('is-built', isIntersecting)), { rootMargin: '-42% 0px -42% 0px' });
    document.querySelectorAll('.build').forEach((el) => middle.observe(el));
    return () => middle.disconnect();
  });
  return null;
}
