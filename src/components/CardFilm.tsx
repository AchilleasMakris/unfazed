'use client';
import { useEffect, useRef, type CSSProperties } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { canHover, prefersReducedMotion } from '@/engine';

/** The website in motion, over the picture of its card, while someone points at the card. */
export function CardFilm({ src, centred }: { src: string; centred?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = video.current, card = el?.closest('a');
    if (!el || !card || !canHover() || prefersReducedMotion()) return;
    let inside = false, resting = 0;
    const start = async () => {
      if (inside || ScrollTrigger.isScrolling()) return; // a card that only passes under the pointer stays still
      inside = true;
      clearTimeout(resting);
      el.currentTime = 0;
      await el.play().catch(() => {});
      if (inside && !el.paused) card.classList.add('is-playing'); // only once there is something to see
    };
    const stop = () => {
      if (!inside) return;
      inside = false;
      card.classList.remove('is-playing');
      resting = window.setTimeout(() => el.pause(), 900); // once it is closed
    };
    card.addEventListener('pointermove', start);
    card.addEventListener('pointerleave', stop);
    return () => {
      clearTimeout(resting);
      card.removeEventListener('pointermove', start);
      card.removeEventListener('pointerleave', stop);
    };
  }, []);
  return <video ref={video} className="card__film" style={centred ? ({ '--film': '50% 0' } as CSSProperties) : undefined} src={src} preload="none" muted loop playsInline tabIndex={-1} aria-hidden="true" />;
}
