'use client';
import { useEffect, useRef, useState } from 'react';
import { isCalm, prefersReducedMotion } from '@/engine';
import { FilmButton } from './FilmButton';

/** Every film begins on the picture of its project and holds it for a moment. A film that follows that picture starts here, in seconds. */
export const FILM_START = 0.8;
const LOOK_FIRST = 1200; // milliseconds that the picture stands before its film takes over

/**
 * A silent recording of a website. It loads when it comes near, plays while it is on the screen, and has a
 * button to stop it. `over`: it lies on the picture that a project opens with, and takes over from it.
 */
export function Film({ src, poster, label, over = false, className = '' }: { src: string; poster?: string; label: string; over?: boolean; className?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false); // it has something to show
  const stopped = useRef(false); // by hand, so it stays that way

  const play = (el: HTMLVideoElement) => {
    if (over && !el.played.length) el.currentTime = FILM_START;
    el.play().catch(() => {}); // a browser that saves power may refuse
  };

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    let wait = 0;
    stopped.current = prefersReducedMotion();
    const start = () => { if (!stopped.current && !(over && isCalm())) play(el); };
    const near = new IntersectionObserver(([entry]) => {
      clearTimeout(wait);
      if (!entry.isIntersecting) el.pause();
      else if (over && !el.played.length) wait = window.setTimeout(start, LOOK_FIRST);
      else start();
    }, { threshold: 0.2 });
    near.observe(el);
    return () => { clearTimeout(wait); near.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `over` never changes
  }, []);

  const toggle = () => {
    const el = video.current;
    if (!el) return;
    stopped.current = playing;
    if (playing) el.pause(); else play(el);
  };

  return (
    <div className={`film${over ? ' film--over' : ''} ${className}`.trim()}>
      <video ref={video} className={seen ? 'is-on' : undefined} src={src} poster={poster} preload="none" muted loop playsInline aria-label={label} onPlay={() => setPlaying(true)} onPlaying={() => setSeen(true)} onPause={() => setPlaying(false)} />
      <FilmButton playing={playing} onClick={toggle} label="the film" />
    </div>
  );
}
