'use client';
import { useRef, useState } from 'react';
import Image from 'next/image';
import { canHover, follow, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { site } from '@/content/site';

const TILT = 12; // degrees

/** The founder's photo. It leans towards the pointer, and a click turns it over to a note. `turns={false}`: the note stands beside it, and it is only a photo. */
export function Polaroid({ turns = true }: { turns?: boolean }) {
  const root = useRef<HTMLButtonElement>(null);
  const tilt = useRef<HTMLSpanElement>(null);
  const [flipped, setFlipped] = useState(false);

  usePage(() => {
    const el = root.current, card = tilt.current;
    if (!el || !card || prefersReducedMotion() || !canHover()) return;
    const { aim, stop } = follow({ x: 0, y: 0 }, { stiffness: 120, damping: 30, mass: 0.8 }, ({ x, y }) => { card.style.transform = `rotateX(${x.toFixed(2)}deg) rotateY(${y.toFixed(2)}deg)`; });
    const move = (e: PointerEvent) => {
      const { left, top, width, height } = el.getBoundingClientRect();
      aim({ x: -((e.clientY - top) / height - 0.5) * 2 * TILT, y: ((e.clientX - left) / width - 0.5) * 2 * TILT });
    };
    const rest = () => aim({ x: 0, y: 0 });
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', rest);
    return () => { stop(); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', rest); };
  });

  if (!turns) return (
    <div className="polaroid">
      <span className="polaroid__face">
        <span className="polaroid__photo"><Image src="/founder-portrait.jpg" alt={`Portrait of ${site.founder}`} fill sizes="(max-width: 809px) 300px, 24vw" quality={85} draggable={false} /></span>
        <span className="polaroid__caption t-body" aria-hidden="true">{site.founder}</span>
      </span>
    </div>
  );
  return (
    <>
      <button ref={root} type="button" className={`polaroid${flipped ? ' is-flipped' : ''}`} onClick={() => setFlipped(!flipped)} aria-pressed={flipped}>
        <span className="sr-only">Photo of {site.founder}. Turn it over to read the note on the back.</span>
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
      <button type="button" className="polaroid__turn t-label" tabIndex={-1} aria-hidden="true" onClick={() => setFlipped(!flipped)}>{flipped ? '[ Turn it back ]' : '[ Turn it over ]'}</button>
      <p className="sr-only" aria-live="polite">{flipped ? site.note.join(' ') : ''}</p>
    </>
  );
}
