'use client';
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/engine';
import { FilmButton } from './FilmButton';

/** A silent recording of a website. It loads when it comes near, plays while it is on the screen, and has a button to stop it. */
export function Film({ src, poster, label }: { src: string; poster: string; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const stopped = useRef(false); // by hand, so it stays that way

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    stopped.current = prefersReducedMotion();
    const near = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !stopped.current) el.play().catch(() => {}); // a browser that saves power may refuse
      else el.pause();
    }, { threshold: 0.2 });
    near.observe(el);
    return () => near.disconnect();
  }, []);

  const toggle = () => {
    const el = video.current;
    if (!el) return;
    stopped.current = playing;
    if (playing) el.pause(); else el.play().catch(() => {});
  };

  return (
    <div className="film">
      <video ref={video} src={src} poster={poster} preload="none" muted loop playsInline aria-label={label} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <FilmButton playing={playing} onClick={toggle} label="the film" />
    </div>
  );
}
