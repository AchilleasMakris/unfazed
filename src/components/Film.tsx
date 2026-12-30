'use client';
import { useEffect, useRef, useState } from 'react';
import { isCalm, prefersReducedMotion } from '@/engine';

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
      if (!entry.isIntersecting) el.pause();
      else if (!stopped.current && !isCalm()) el.play().catch(() => {}); // a browser that saves power may refuse
    }, { threshold: 0.3 });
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
    <div className="film" data-rise="">
      <video ref={video} src={src} poster={poster} preload="none" muted loop playsInline aria-label={label} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" className="film__button" onClick={toggle} aria-label={`${playing ? 'Stop' : 'Play'} the film`}>
        <svg viewBox="0 0 12 12" width="14" height="14" fill="currentColor" aria-hidden="true"><path d={playing ? 'M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z' : 'M3 1.2l7.2 4.8L3 10.8z'} /></svg>
      </button>
    </div>
  );
}
