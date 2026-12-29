// Every part of a page is a sheet: each child of <main>, and the footer. A part stands still when its
// end is reached, and the next one comes up over it behind the curve. The places are plain CSS
// (`position: sticky`, see base.css), so the browser scrolls them. This file only measures how tall
// the parts are, draws the corner, and helps the keyboard: a part that is covered counts as visible.
// What stands at the left edge (`data-held`) waits until the corner no longer cuts it.
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isCalm } from './calm';
import { corner, TRAVEL } from './curve';
import { watchHeight } from './grow';
import { scrollToY } from './scroll';

const tall = (part: HTMLElement) => part.style.setProperty('--height', `${part.offsetHeight}px`);

/** Where something is on the page when no part is held back, in pixels from the top. */
function placeOf(el: Element) {
  const part = el.closest<HTMLElement>('main > *');
  if (!part) return el.getBoundingClientRect().top + scrollY;
  part.style.position = 'relative';
  part.style.top = 'auto'; // a part that is taller than the screen has a negative one, which would move it now
  const top = el.getBoundingClientRect().top + scrollY;
  part.style.position = part.style.top = '';
  return top;
}

/** How far to scroll so that something stands `room` pixels below the top. Never past the end of its part, where the next one starts to come over it. */
export function reach(el: Element, room: number) {
  const part = el.closest<HTMLElement>('main > *'), y = placeOf(el) - room;
  return Math.max(0, part ? Math.min(y, placeOf(part) + Math.max(0, part.offsetHeight - innerHeight)) : y);
}

export function initSheets() {
  const main = document.getElementById('main')!, footer = document.querySelector<HTMLElement>('.footer')!;
  const parts = [...main.children] as HTMLElement[], sheets = [...parts.slice(1), footer];
  const measure = () => parts.forEach(tall);
  measure();
  ScrollTrigger.addEventListener('refreshInit', measure);
  const stop = watchHeight(parts);

  let r = 0;
  sheets.forEach((el, i) => {
    const under = parts[i], slow = el.querySelector<HTMLElement>('[data-travel]'); // a picture that fills the sheet travels less than the sheet, see curve.ts
    const held = el.querySelectorAll<HTMLElement>('[data-held]');
    const draw = ({ progress }: { progress: number }) => {
      el.style.clipPath = progress < 1 ? `inset(0px round ${(r * (1 - progress)).toFixed(1)}px 0px 0px 0px)` : 'none';
      if (slow) slow.style.transform = progress < 1 ? `translate3d(0, ${((progress - 1) * (1 - TRAVEL) * innerHeight).toFixed(1)}px, 0)` : '';
      held.forEach((e) => { e.style.opacity = progress < 0.55 ? Math.max(0, (progress - 0.4) / 0.15).toFixed(3) : ''; });
      if (!isCalm()) under.style.setProperty('--shade', progress.toFixed(3));
    };
    ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'top top', onUpdate: draw, onRefresh: (self) => { r = corner(innerWidth, innerHeight); draw(self); } });
  });

  const focus = (e: FocusEvent) => {
    const target = e.target as HTMLElement, i = parts.findIndex((part) => part.contains(target));
    if (i < 0 || !target.matches(':focus-visible') || target === parts[i]) return;
    const box = target.getBoundingClientRect();
    if (box.top >= 0 && sheets[i].getBoundingClientRect().top > box.bottom + 8) return; // it can be seen, and nothing lies over it
    scrollToY(reach(target, innerHeight * 0.4), true);
  };
  main.addEventListener('focusin', focus);

  return () => {
    stop();
    ScrollTrigger.removeEventListener('refreshInit', measure);
    main.removeEventListener('focusin', focus);
    parts.forEach((part) => { part.style.removeProperty('--height'); part.style.removeProperty('--shade'); });
    sheets.forEach((el) => { el.style.clipPath = ''; el.querySelector<HTMLElement>('[data-travel]')?.style.removeProperty('transform'); el.querySelectorAll<HTMLElement>('[data-held]').forEach((e) => { e.style.opacity = ''; }); });
  };
}
