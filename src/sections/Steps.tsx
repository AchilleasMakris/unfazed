'use client';
import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { steps } from '@/content/services';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

/** The row of stages. Swipe it, drag it with the mouse, use the arrow keys or the two buttons. */
export function Steps() {
  const list = useRef<HTMLUListElement>(null);
  const move = useRef<(way: 1 | -1) => void>(() => {});
  const [edge, setEdge] = useState({ start: true, end: false });

  usePage(() => {
    const row = list.current;
    if (!row) return;
    const cards = [...row.children] as HTMLElement[];
    const end = () => row.scrollWidth - row.clientWidth;
    const stops = () => cards.map((c) => Math.min(c.offsetLeft - cards[0].offsetLeft, end()));
    const nearest = (x: number) => stops().reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
    let slide: gsap.core.Tween | undefined, target = 0;

    // The browser snaps by itself after a swipe. That has to wait while the row is moved from here.
    const go = (x: number) => {
      slide?.kill();
      target = x;
      if (prefersReducedMotion()) { row.scrollLeft = x; return; }
      row.classList.add('is-moving');
      slide = gsap.to(row, { scrollLeft: x, duration: 0.6, ease: 'soft', onComplete: () => row.classList.remove('is-moving') });
    };
    move.current = (way) => {
      const x = slide?.isActive() ? target : row.scrollLeft, all = stops();
      go((way > 0 ? all.find((s) => s > x + 4) : all.filter((s) => s < x - 4).pop()) ?? nearest(x));
    };
    const look = () => setEdge((was) => {
      const now = { start: row.scrollLeft < 4, end: row.scrollLeft > end() - 4 };
      return was.start === now.start && was.end === now.end ? was : now;
    });

    // Dragging with a mouse. Touch and trackpads scroll the row on their own.
    let from = 0, left = 0, dragged = 0, speed = 0, moved = 0, down = false;
    const start = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      slide?.kill();
      down = true; from = e.clientX; left = row.scrollLeft; dragged = 0; speed = 0;
    };
    const drag = (e: PointerEvent) => {
      if (!down) return;
      const x = e.clientX - from;
      if (Math.abs(x) > 3 && !row.classList.contains('is-dragging')) { row.setPointerCapture(e.pointerId); row.classList.add('is-dragging', 'is-moving'); }
      speed = speed * 0.7 + (x - dragged) * 0.3;
      dragged = x;
      moved = e.timeStamp;
      row.scrollLeft = left - x;
    };
    const drop = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      if (!row.classList.contains('is-dragging')) { if (row.classList.contains('is-moving')) go(nearest(row.scrollLeft)); return; } // a click that stopped the row
      row.classList.remove('is-dragging');
      go(nearest(row.scrollLeft - (e.timeStamp - moved > 80 ? 0 : speed * 14))); // a hand that has stopped throws nothing
    };
    const keys = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      move.current(e.key === 'ArrowRight' ? 1 : -1);
    };
    const size = new ResizeObserver(look);
    size.observe(row);
    const on = [['scroll', look], ['pointerdown', start], ['pointermove', drag], ['pointerup', drop], ['pointercancel', drop], ['keydown', keys]] as [string, EventListener][];
    on.forEach(([name, fn]) => row.addEventListener(name, fn, { passive: name === 'scroll' }));
    return () => {
      slide?.kill();
      size.disconnect();
      row.classList.remove('is-moving', 'is-dragging');
      on.forEach(([name, fn]) => row.removeEventListener(name, fn));
    };
  });

  const arrow = (way: 1 | -1, name: string, off: boolean) => (
    <button type="button" className="steps__arrow" aria-label={name} aria-disabled={off} onClick={() => { if (!off) move.current(way); }}>
      <svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d={way > 0 ? 'M1.5 7h11M8 2.5L12.5 7 8 11.5' : 'M12.5 7h-11M6 2.5L1.5 7 6 11.5'} /></svg>
    </button>
  );
  return (
    <div className="steps__row">
      <ul ref={list} className="steps" tabIndex={0} aria-label="The five stages">
        {steps.map(({ name, text, time }) => (
          <li key={name} className="step" data-rise="">
            <h3 className="t-h6">{name}</h3>
            <div className="step__text"><p className="t-body">{text}</p><p className="t-label">{time}</p></div>
          </li>
        ))}
      </ul>
      <div className="steps__foot"><span className="steps__line" />{arrow(-1, 'Earlier stages', edge.start)}{arrow(1, 'Later stages', edge.end)}</div>
    </div>
  );
}
