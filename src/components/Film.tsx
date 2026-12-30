'use client';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { isCalm, prefersReducedMotion } from '@/engine';

const NARROW = '(max-width: 37.49em)';
const onNarrow = (tell: () => void) => { const query = matchMedia(NARROW); query.addEventListener('change', tell); return () => query.removeEventListener('change', tell); };

/** A silent recording of a website. It plays while it is on the screen, and has a button to stop it, in the cell under it, where it covers nothing. The picture lies on it until it really plays. */
export function Film({ src, poster, phone, label }: { src: string; poster: string; phone?: { src: string; poster: string }; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [begun, setBegun] = useState(false);
  const narrow = useSyncExternalStore(onNarrow, () => matchMedia(NARROW).matches, () => false);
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
      <div className={`film turned${phone ? ' film--phone' : ''}`} data-settle="">
      <video ref={video} src={phone && narrow ? phone.src : src} preload="none" muted loop playsInline aria-label={label} onPlaying={() => setBegun(true)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      {!begun && <Image className="film__wide" src={poster} alt="" width={2560} height={1600} quality={85} sizes={phone ? '(max-width: 599px) 1px, 98vw' : '98vw'} />}
      {!begun && phone && <Image className="film__tall" src={phone.poster} alt="" width={1080} height={2337} quality={85} sizes="(max-width: 599px) 100vw, 1px" />}
      </div>
      <button type="button" className="film__button" onClick={toggle} aria-label={`${playing ? 'Stop' : 'Play'} the film`}>
        <svg viewBox="0 0 12 12" width="14" height="14" fill="currentColor" aria-hidden="true"><path d={playing ? 'M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z' : 'M3 1.2l7.2 4.8L3 10.8z'} /></svg>
      </button>
    </div>
  );
}
