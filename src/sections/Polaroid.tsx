'use client';
import { useRef, useState } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { canHover, follower, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { site } from '@/content/site';

const TILT = 15; // degrees
const NOTE = `Hi there,

Nice to meet you ♡

I'm the founder of Unfazed. We’re a brand design agency helping ambitious businesses build brands that stand out and mean something. We turn complex ideas into clear positioning, distinctive identities, and cohesive brand experiences.`;

/** The founder's photo. It leans towards the pointer and flips over to a note. */
export function Polaroid() {
  const root = useRef<HTMLButtonElement>(null);
  const flip = useRef<HTMLSpanElement>(null);
  const [flipped, setFlipped] = useState(false);
  const turn = useRef({ to: 0, wake: () => {} });

  usePage(() => {
    const el = root.current, tilt = flip.current?.parentElement, card = flip.current;
    if (!el || !tilt || !card) return;
    if (prefersReducedMotion()) { turn.current.wake = () => { card.style.transform = `rotateY(${turn.current.to}deg)`; }; return; }
    const x = follower(0, { stiffness: 120, damping: 30, mass: 0.8 });
    const y = follower(0, { stiffness: 120, damping: 30, mass: 0.8 });
    const z = follower(turn.current.to, { stiffness: 240, damping: 24, mass: 0.7 });
    const target = { x: 0, y: 0 };
    let moving = false;
    const tick = (_: number, ms: number) => {
      const dt = ms / 1000;
      x.step(target.x, dt); y.step(target.y, dt); z.step(turn.current.to, dt);
      tilt.style.transform = `rotateX(${x.value.toFixed(2)}deg) rotateY(${y.value.toFixed(2)}deg)`;
      card.style.transform = `rotateY(${z.value.toFixed(2)}deg)`;
      if (x.resting && y.resting && z.resting) { gsap.ticker.remove(tick); moving = false; }
    };
    const wake = () => { if (!moving) { moving = true; gsap.ticker.add(tick); } };
    turn.current.wake = () => { target.x = 0; target.y = 0; wake(); };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      target.x = -((e.clientY - r.top) / r.height - 0.5) * 2 * TILT;
      target.y = ((e.clientX - r.left) / r.width - 0.5) * 2 * TILT;
      wake();
    };
    const rest = () => { target.x = 0; target.y = 0; wake(); };
    if (canHover()) { el.addEventListener('pointermove', move); el.addEventListener('pointerleave', rest); }
    return () => {
      gsap.ticker.remove(tick);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', rest);
    };
  });

  const onClick = () => {
    turn.current.to = flipped ? 0 : 180;
    turn.current.wake();
    setFlipped(!flipped);
  };

  return (
    <>
      <button ref={root} type="button" className="polaroid" onClick={onClick} aria-pressed={flipped}>
        <span className="sr-only">Photo of {site.founder}. Flip it to read the note on the back.</span>
        <span className="polaroid__tilt" aria-hidden="true">
          <span ref={flip} className="polaroid__flip">
            <span className="polaroid__face">
              <span className="polaroid__photo"><Image src="/founder.jpg" alt="" fill sizes="340px" quality={85} draggable={false} /></span>
              <span className="polaroid__caption">{site.founder}</span>
            </span>
            <span className="polaroid__face polaroid__face--back"><span className="polaroid__note">{NOTE}</span></span>
          </span>
        </span>
      </button>
      <p className="sr-only" aria-live="polite">{flipped ? NOTE : ''}</p>
    </>
  );
}
