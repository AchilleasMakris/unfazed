'use client';
import Image from 'next/image';
import { useRef } from 'react';
import { isCalm, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import drawing from '@/drawings/mountain.svg';

/** The mountain at the end of a page: it does not move, whatever the wind does. A picture first, like the horse. Shortly before it is reached its sky begins to move, see sky-life.ts. */
export function Mountain({ alt }: { alt: string }) {
  const root = useRef<HTMLDivElement>(null);

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    let gone = false, end = () => {};
    const start = async () => {
      if (isCalm()) return;
      const [{ blow }, text] = await Promise.all([import('./sky-life'), fetch(drawing.src).then((r) => (r.ok ? r.text() : Promise.reject(r.status)))]);
      const svg = document.importNode(new DOMParser().parseFromString(text, 'image/svg+xml').documentElement, true) as unknown as SVGSVGElement;
      if (gone || svg.nodeName !== 'svg') return;
      svg.setAttribute('aria-hidden', 'true'); // the picture has the words
      el.append(svg);
      el.classList.add('is-alive');
      const stop = blow(svg);
      end = () => { stop(); svg.remove(); el.classList.remove('is-alive'); };
    };
    const near = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { near.disconnect(); start().catch(() => {}); } }, { rootMargin: '400px' });
    near.observe(el);
    return () => { gone = true; near.disconnect(); end(); };
  });

  return <div ref={root} className="mountain"><Image src={drawing} alt={alt} unoptimized /></div>;
}
