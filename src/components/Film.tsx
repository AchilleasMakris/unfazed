'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { isCalm, prefersReducedMotion } from '@/engine';

/** A silent recording of a website. It plays while it is on the screen, and has a button to stop it, in the cell under it, where it covers nothing. The picture lies on it until it really plays. */
export function Film({ src, poster, label }: { src: string; poster: string; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [begun, setBegun] = useState(false);
  const stopped = useRef(false); // by hand, so it stays that way

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    stopped.current = prefersReducedMotion() || !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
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
    <div className="film__box">
      <div className="film turned" data-settle="">
      <video ref={video} src={src} preload="none" muted loop playsInline aria-label={label} onPlaying={() => setBegun(true)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      {!begun && <Image src={poster} alt="" width={2560} height={1600} quality={85} sizes="98vw" />}
      </div>
      <button type="button" className="film__button" onClick={toggle} aria-label={`${playing ? 'Stop' : 'Play'} the film`}>
        <svg viewBox="0 0 12 12" width="14" height="14" fill="currentColor" aria-hidden="true"><path d={playing ? 'M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z' : 'M3 1.2l7.2 4.8L3 10.8z'} /></svg>
      </button>
    </div>
  );
}
