'use client';
import Image from 'next/image';
import { useRef } from 'react';
import { isCalm, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import drawing from '@/drawings/horse.svg';

/** The horse of the opening. It is a picture first, for everybody. Then the same file is read again and starts to live, see horse-life.ts. */
export function Horse() {
  const root = useRef<HTMLDivElement>(null);

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion() || isCalm()) return;
    let gone = false, end = () => {};
    const start = async () => {
      const [{ live }, text] = await Promise.all([import('./horse-life'), fetch(drawing.src).then((r) => (r.ok ? r.text() : Promise.reject(r.status)))]);
      const svg = document.importNode(new DOMParser().parseFromString(text, 'image/svg+xml').documentElement, true) as unknown as SVGSVGElement;
      if (gone || svg.nodeName !== 'svg') return;
      svg.setAttribute('aria-hidden', 'true'); // the picture has the words
      el.append(svg);
      el.classList.add('is-alive');
      const stop = live(svg);
      end = () => { stop(); svg.remove(); el.classList.remove('is-alive'); };
    };
    const timer = setTimeout(() => { start().catch(() => {}); }, document.documentElement.classList.contains('has-opened') ? 700 : 1500); // after the page has come in
    return () => { gone = true; clearTimeout(timer); end(); };
  });

  return (
    <div ref={root} className="horse">
      <Image src={drawing} alt="Ένα ήρεμο άλογο με κλειστά μάτια και τη χαίτη του στον άνεμο" lang="el" unoptimized preload fetchPriority="high" />
    </div>
  );
}
