'use client';
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { steps } from '@/content/services';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { StepShader } from './StepShader';

const PAUSE = 1.5; // seconds between moves

/** The row of stages. Drag it, scroll it, use the arrow keys, or let it move by itself once. */
export function Steps({ autoPlay = false }: { autoPlay?: boolean }) {
  const ref = useRef<HTMLUListElement>(null);

  usePage(() => {
    const row = ref.current;
    if (!row) return;
    const cards = [...row.children] as HTMLElement[];
    const end = () => row.scrollWidth - row.clientWidth;
    const stops = () => cards.map((c) => Math.min(c.offsetLeft - cards[0].offsetLeft, end()));
    const nearest = (x: number) => stops().reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
    let slide: gsap.core.Tween | undefined;
    let next: gsap.core.Tween | undefined;

    // The browser snaps by itself after a swipe. That has to wait while the row is moved from here.
    const go = (x: number, duration = 0.9) => {
      slide?.kill();
      if (prefersReducedMotion()) { row.scrollLeft = x; return; }
      row.classList.add('is-moving');
      slide = gsap.to(row, { scrollLeft: x, duration, ease: 'soft', onComplete: () => row.classList.remove('is-moving') });
    };
    const stop = () => { next?.kill(); next = undefined; };

    if (autoPlay && !prefersReducedMotion()) {
      const turn = () => {
        const x = stops().find((s) => s > row.scrollLeft + 4);
        if (x === undefined) return; // the end: it does not start over
        go(x);
        next = gsap.delayedCall(PAUSE + 0.9, turn);
      };
      let done = false;
      ScrollTrigger.create({
        trigger: row, start: 'center bottom', end: 'bottom top',
        onToggle: ({ isActive }) => { stop(); if (isActive && !done) next = gsap.delayedCall(PAUSE, turn); },
      });
      const quit = () => { done = true; stop(); };
      ['pointerdown', 'focusin', 'wheel', 'touchstart'].forEach((t) => row.addEventListener(t, quit, { passive: true, once: true }));
    }

    // Dragging with a mouse. Touch and trackpads scroll the row on their own.
    let from = 0, left = 0, dragged = 0, speed = 0, down = false;
    const start = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      slide?.kill();
      down = true; from = e.clientX; left = row.scrollLeft; dragged = 0; speed = 0;
    };
    const drag = (e: PointerEvent) => {
      if (!down) return;
      if (!(e.buttons & 1)) { drop(); return; } // the button was let go outside the row
      const x = e.clientX - from;
      if (Math.abs(x) > 3 && !row.classList.contains('is-dragging')) { row.setPointerCapture(e.pointerId); row.classList.add('is-dragging', 'is-moving'); }
      speed = speed * 0.7 + (x - dragged) * 0.3;
      dragged = x;
      row.scrollLeft = left - x;
    };
    const drop = () => {
      if (!down) return;
      down = false;
      // A plain click can stop the row halfway between two cards. This moves it on.
      if (!row.classList.contains('is-moving')) return;
      row.classList.remove('is-dragging');
      go(nearest(row.scrollLeft - speed * 14), 0.7);
    };
    const keys = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const all = stops(), x = row.scrollLeft;
      go((e.key === 'ArrowRight' ? all.find((s) => s > x + 4) : all.findLast((s) => s < x - 4)) ?? nearest(x), 0.6);
    };
    row.addEventListener('pointerdown', start);
    row.addEventListener('pointermove', drag);
    row.addEventListener('pointerup', drop);
    row.addEventListener('pointercancel', drop);
    row.addEventListener('keydown', keys);
    return () => {
      stop(); slide?.kill();
      row.classList.remove('is-moving', 'is-dragging');
      row.removeEventListener('pointerdown', start);
      row.removeEventListener('pointermove', drag);
      row.removeEventListener('pointerup', drop);
      row.removeEventListener('pointercancel', drop);
      row.removeEventListener('keydown', keys);
    };
  });

  return (
    <div className="steps__frame">
      <ul ref={ref} className="steps" tabIndex={0} aria-label="The five stages">
        {steps.map(({ name, text, time }, i) => (
          <li key={name} className="step" data-appear data-x="60" data-for="0.9" data-delay={(i * 0.08).toFixed(2)} data-at="0.3" data-replay>
            <StepShader index={i} />
            <div className="step__head"><h3 className="t-h4">{name}</h3><span className="t-h4" aria-hidden="true">{i + 1}</span></div>
            <div className="step__text"><p className="t-body">{text}</p><p className="t-label">{time}</p></div>
          </li>
        ))}
      </ul>
    </div>
  );
}
