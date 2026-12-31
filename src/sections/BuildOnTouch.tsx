'use client';
import { usePage } from '@/engine/next';

/** A finger cannot point. There, the plan in the middle of the window is the one that gets built. */
export function BuildOnTouch() {
  usePage(() => {
    if (matchMedia('(hover: hover)').matches) return;
    const middle = new IntersectionObserver((all) => all.forEach(({ target, isIntersecting }) => target.classList.toggle('is-built', isIntersecting)), { rootMargin: '-42% 0px -42% 0px' });
    document.querySelectorAll('.build').forEach((el) => middle.observe(el));
    return () => middle.disconnect();
  });
  return null;
}
