'use client';
import { useEffect, useRef } from 'react';
import { canHover, prefersReducedMotion } from '@/engine';

/** The website in motion, over the picture of its card, while someone points at the card. */
export function CardFilm({ src }: { src: string }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = video.current, card = el?.closest('a');
    if (!el || !card || !canHover() || prefersReducedMotion()) return;
    let inside = false;
    const start = async () => {
      inside = true;
      el.currentTime = 0;
      await el.play().catch(() => {});
      if (inside && !el.paused) el.classList.add('is-on'); // only once there is something to see
    };
    const stop = () => { inside = false; el.classList.remove('is-on'); };
    const rest = () => { if (!inside) el.pause(); };
    card.addEventListener('pointerenter', start);
    card.addEventListener('pointerleave', stop);
    el.addEventListener('transitionend', rest);
    return () => {
      card.removeEventListener('pointerenter', start);
      card.removeEventListener('pointerleave', stop);
      el.removeEventListener('transitionend', rest);
    };
  }, []);
  return <video ref={video} className="card__film" src={src} preload="none" muted loop playsInline tabIndex={-1} aria-hidden="true" />;
}
