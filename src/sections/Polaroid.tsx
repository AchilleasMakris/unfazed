'use client';
import { useRef, useState } from 'react';
import Image from 'next/image';
import { canHover, follow, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { site } from '@/content/site';

const TILT = 12; // degrees

/** The founder's photo. It leans towards the pointer, and a click turns it over to a note. Its shadow goes the other way. `turns={false}`: the note stands beside it, and it only leans. */
export function Polaroid({ turns = true }: { turns?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const shadow = useRef<HTMLSpanElement>(null);
  const tilt = useRef<HTMLSpanElement>(null);
  const [flipped, setFlipped] = useState(false);

  usePage(() => {
    const el = root.current, card = tilt.current;
    if (!el || !card || prefersReducedMotion() || !canHover()) return;
    const { aim, stop } = follow({ x: 0, y: 0 }, { stiffness: 120, damping: 30, mass: 0.8 }, ({ x, y }) => { 
      card.style.transform = `rotateX(${x.toFixed(2)}deg) rotateY(${y.toFixed(2)}deg)`;
      if (shadow.current) shadow.current.style.transform = `translate(${(-0.8 * y).toFixed(1)}px, ${(10 + 0.5 * x).toFixed(1)}px)`;
    });
    const move = (e: PointerEvent) => {
      const { left, top, width, height } = el.getBoundingClientRect();
      aim({ x: -((e.clientY - top) / height - 0.5) * 2 * TILT, y: ((e.clientX - left) / width - 0.5) * 2 * TILT });
    };
    const rest = () => aim({ x: 0, y: 0 });
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', rest);
    return () => { stop(); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', rest); };
  });

  const dark = <span ref={shadow} className="polaroid__shadow" aria-hidden="true" />;
  const turn = () => {
    setFlipped(!flipped);
    // The card stands on its edge at 13% of the turn, and its shadow is a line then.
    if (!prefersReducedMotion()) shadow.current?.animate([{ scale: '1 1', easing: 'ease-in' }, { scale: '0.15 1', offset: 0.13, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }, { scale: '1 1' }], 600);
  };

  if (!turns) return (
    <div ref={root as React.RefObject<HTMLDivElement>} className="polaroid">
      {dark}
      <span ref={tilt} className="polaroid__tilt"><span className="polaroid__face">
        <span className="polaroid__photo"><Image src="/founder-portrait.jpg" alt={`Portrait of ${site.founder}`} fill sizes="(max-width: 809px) 300px, 24vw" quality={85} draggable={false} /></span>
        <span className="polaroid__caption t-body" aria-hidden="true">{site.founder}</span>
      </span></span>
    </div>
  );
  return (
    <>
      <button ref={root as React.RefObject<HTMLButtonElement>} type="button" className={`polaroid${flipped ? ' is-flipped' : ''}`} onClick={turn} aria-pressed={flipped}>
        <span className="sr-only">Photo of {site.founder}. Turn it over to read the note on the back.</span>
        {dark}
        <span ref={tilt} className="polaroid__tilt" aria-hidden="true">
          <span className="polaroid__flip">
            <span className="polaroid__face">
              <span className="polaroid__photo"><Image src="/founder-portrait.jpg" alt="" fill sizes="(max-width: 809px) 300px, 24vw" quality={85} loading="eager" fetchPriority="low" draggable={false} /></span>
              <span className="polaroid__caption t-body">{site.founder}</span>
            </span>
            <span className="polaroid__face polaroid__face--back">{site.note.map((line) => <span key={line} className="polaroid__note">{line}</span>)}</span>
          </span>
        </span>
      </button>
      {/* the words do the same for a mouse or a finger. The button above says it to everyone else */}
      <button type="button" className="polaroid__turn t-label" tabIndex={-1} aria-hidden="true" onClick={turn}>{flipped ? '[ Turn it back ]' : '[ Turn it over ]'}</button>
      <p className="sr-only" aria-live="polite">{flipped ? site.note.join(' ') : ''}</p>
    </>
  );
}
