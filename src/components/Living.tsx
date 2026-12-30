'use client';
import Image, { type StaticImageData } from 'next/image';
import { useRef } from 'react';
import { isCalm, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

/** What makes a drawing move, by its name. It is only read when it is needed. */
const LIFE: Record<string, () => Promise<(svg: SVGSVGElement) => () => void>> = {
  horse: () => import('@/sections/horse-life').then((m) => m.live),
  mountain: () => import('@/sections/sky-life').then((m) => m.blow),
  ...Object.fromEntries(['building', 'drawing', 'candle', 'stork'].map((name) => [name, () => import('@/sections/scene-life').then((m) => (svg: SVGSVGElement) => m.play(svg, name))])),
};

/** Where the picture lies in its frame, said the way a drawing says it. */
function place(svg: SVGSVGElement, img: Element) {
  const { objectFit, objectPosition } = getComputedStyle(img), [x, y] = objectPosition.split(' ').map((v) => (parseFloat(v) < 25 ? 'Min' : parseFloat(v) > 75 ? 'Max' : 'Mid'));
  svg.setAttribute('preserveAspectRatio', `x${x}Y${y} ${objectFit === 'cover' ? 'slice' : 'meet'}`);
}

/** A drawing that lives. It is a picture first, for everybody. Then the same file is read again and starts to move: `first`, once the page has come in, or else shortly before it is reached. */
export function Living({ src, alt, name, lang, first = false }: { src: StaticImageData; alt: string; name: string; lang?: string; first?: boolean }) {
  const root = useRef<HTMLDivElement>(null);

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    let gone = false, end = () => {};
    const start = async () => {
      if (isCalm()) return;
      const life = LIFE[name] ?? (() => import('@/sections/still-life').then((m) => (svg: SVGSVGElement) => m.still(svg, name)));
      const [live, text] = await Promise.all([life(), fetch(src.src).then((r) => (r.ok ? r.text() : Promise.reject(r.status)))]);
      const svg = document.importNode(new DOMParser().parseFromString(text, 'image/svg+xml').documentElement, true) as unknown as SVGSVGElement;
      if (gone || svg.nodeName !== 'svg') return;
      const again = () => place(svg, el.firstElementChild!);
      again();
      svg.setAttribute('aria-hidden', 'true'); // the picture has the words
      el.append(svg);
      el.classList.add('is-alive');
      addEventListener('resize', again);
      const stop = live(svg);
      end = () => { stop(); removeEventListener('resize', again); svg.remove(); el.classList.remove('is-alive'); };
    };
    const go = () => { start().catch(() => {}); };
    if (first) {
      const timer = setTimeout(go, document.documentElement.classList.contains('has-opened') ? 700 : 1500);
      return () => { gone = true; clearTimeout(timer); end(); };
    }
    const near = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { near.disconnect(); go(); } }, { rootMargin: '400px' });
    near.observe(el);
    return () => { gone = true; near.disconnect(); end(); };
  });

  return <div ref={root} className={`living living--${name}`}><Image src={src} alt={alt} lang={lang} unoptimized {...(first ? { preload: true, fetchPriority: 'high' as const } : { loading: 'lazy' as const })} /></div>;
}
