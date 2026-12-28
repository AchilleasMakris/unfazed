'use client';
import Image from 'next/image';
import { useRef } from 'react';
import { usePage } from '@/engine/next';
import { prefersReducedMotion } from '@/engine';

type Props = {
  cover: string;
  video?: string;
  alt: string;
  sizes: string;
  focus?: string;
  eager?: boolean;
  /** `view` plays while it is on screen. `manual` leaves it to the work stage. */
  play?: 'view' | 'manual';
};

/** A recording of the live site over its first frame. The picture is always there, the film is extra. */
export function SiteVideo({ cover, video: film, alt, sizes, focus, eager, play = 'view' }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  usePage(() => {
    const video = ref.current;
    if (!video) return;
    const show = () => video.classList.add('is-playing');
    video.addEventListener('playing', show);
    if (play === 'manual' || prefersReducedMotion()) return () => video.removeEventListener('playing', show);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !video.dataset.paused) video.play().catch(() => {}); else video.pause();
    }, { threshold: 0.35 });
    io.observe(video);
    return () => { io.disconnect(); video.pause(); video.removeEventListener('playing', show); };
  });

  const style = focus ? { objectPosition: focus } : undefined;
  return (
    <div className="sitevideo">
      <Image src={cover} alt={alt} fill sizes={sizes} quality={85} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} style={style} />
      {film && <video ref={ref} src={film} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} style={style} />}
    </div>
  );
}
