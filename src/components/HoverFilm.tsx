'use client';
import { useEffect, useRef } from 'react';
import type { Laptop } from '@/content/laptops';
import { isCalm, prefersReducedMotion } from '@/engine';

const REST = 450; // milliseconds a mouse is over a website that stands still, before its film is asked for
const FADE = 400; // a little longer than the film takes to go (components.css)

/** The page on the screen of the laptop: from its own flat size to the four corners in the photo, which fills its frame from the middle. */
function onScreen({ photo, page, corners }: Laptop, frame: HTMLElement) {
  const w = frame.offsetWidth, h = frame.offsetHeight, scale = Math.max(w / photo[0], h / photo[1]), wide = photo[0] * scale;
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = corners.map(([x, y]) => [x * wide + (w - wide) / 2, y * wide + (h - photo[1] * scale) / 2]);
  const ax = x1 - x2, bx = x3 - x2, cx = x0 - x1 + x2 - x3, ay = y1 - y2, by = y3 - y2, cy = y0 - y1 + y2 - y3, d = ax * by - bx * ay;
  const g = (cx * by - bx * cy) / d, k = (ax * cy - cx * ay) / d, [W, H] = page;
  return `matrix3d(${[(x1 - x0 + g * x1) / W, (y1 - y0 + g * y1) / W, 0, g / W, (x3 - x0 + k * x3) / H, (y3 - y0 + k * y3) / H, 0, k / H, 0, 0, 1, 0, x0, y0, 0, 1].join(',')})`;
}

/**
 * The film of a website over its picture. Under a mouse that rests on it, it plays once, and begins with the very picture that is there already.
 * `of`: what the mouse rests on. `reach`: how far down the window that may stand, as a part of its height.
 */
export function HoverFilm({ src, of, reach = 1, laptop, className = '' }: { src: string; of: string; reach?: number; laptop?: Laptop; className?: string }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const film = video.current!, holder = film.closest<HTMLElement>(of)!;
    let wait = 0, rewind = 0;
    const stop = () => {
      clearTimeout(wait);
      if (!film.classList.contains('is-on')) { film.pause(); return; }
      film.classList.remove('is-on'); // the picture comes back, and then the film goes to its beginning
      rewind = window.setTimeout(() => { if (!film.classList.contains('is-on')) { film.pause(); film.currentTime = 0; } }, FADE);
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || isCalm() || prefersReducedMotion() || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
      clearTimeout(wait);
      let last = NaN;
      const look = () => {
        const { top } = holder.getBoundingClientRect(), still = Math.abs(top - last) < 1 && top < innerHeight * reach;
        last = top;
        if (!still) { wait = window.setTimeout(look, REST); return; }
        if (laptop) film.style.transform = onScreen(laptop, film.parentElement!);
        film.play().catch(() => {}); // a browser that saves power may refuse
      };
      look();
    };
    const on = () => film.classList.add('is-on');
    holder.addEventListener('pointerenter', enter);
    holder.addEventListener('pointerleave', stop);
    film.addEventListener('playing', on);
    film.addEventListener('ended', stop);
    return () => {
      clearTimeout(wait);
      clearTimeout(rewind);
      film.pause();
      holder.removeEventListener('pointerenter', enter);
      holder.removeEventListener('pointerleave', stop);
      film.removeEventListener('playing', on);
      film.removeEventListener('ended', stop);
    };
  }, [of, reach, laptop]);

  return <video ref={video} className={`hover-film ${className}`} src={src} style={laptop && { width: laptop.page[0], height: laptop.page[1] }} preload="none" muted playsInline aria-hidden="true" tabIndex={-1} />;
}
