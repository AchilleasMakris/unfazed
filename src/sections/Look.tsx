'use client';
// The design of a website: its colours run through the lanes of our symbol, next to a film of the
// website, and pictures that are worth a closer look. They stand in one of three ways, so that two
// projects after each other do not look the same.
import { useRef, type CSSProperties } from 'react';
import Image, { getImageProps } from 'next/image';
import { gsap } from 'gsap';
import { Drawing, DRAWN, UNDRAWN } from '@/components/Drawing';
import { Film } from '@/components/Film';
import { Title } from '@/components/Title';
import type { Project } from '@/content';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

const sizes = (arrange: Project['arrange'], i: number, count: number) => {
  if (arrange === 'row') return `(max-width: 809px) ${i === 0 && count % 2 ? 96 : 48}vw, ${Math.ceil(98 / count)}vw`;
  return !arrange && i === 0 ? '(max-width: 1440px) 98vw, 1416px' : '(max-width: 809px) 96vw, (max-width: 1440px) 49vw, 702px';
};

export function Look({ project: { client, colour = '#8aa4ff', colours, typefaces, film, screen, cover, gallery, arrange } }: { project: Project }) {
  const symbol = useRef<HTMLDivElement>(null);
  const [ground, inner = ground, outer = inner] = colours;
  const drawn = new Set([ground, inner, outer, colour]).size > 2; // with fewer colours some of its parts could not be seen
  const wide = arrange === 'full' ? gallery[0] : undefined, others = wide ? gallery.slice(1) : gallery;

  usePage(() => {
    const el = symbol.current;
    if (!el || prefersReducedMotion()) return;
    el.querySelectorAll('.drawing__brush').forEach((brush, i) => gsap.fromTo(brush, UNDRAWN, { ...DRAWN, ease: 'none', scrollTrigger: { trigger: el, start: `top ${85 - i * 8}%`, end: `top ${40 - i * 8}%`, scrub: true } }));
  });

  if (!ground && !typefaces && !film && !gallery.length) return null;
  const swatches = ground ? [...new Set([...colours, colour])] : [];
  return (
    <section className="look" aria-labelledby="look-title">
      <div className="look__head">
        <Title id="look-title" className="t-h2">{ground || typefaces ? 'Colour and type' : 'Up close'}</Title>
        <dl className="look__facts">
          {ground && <div><dt className="t-label c-muted">Colours</dt><dd><ul className="swatches t-label">{swatches.map((c) => <li key={c}><i style={{ background: c }} />{c.toUpperCase()}</li>)}</ul></dd></div>}
          {typefaces && <div><dt className="t-label c-muted">Typefaces</dt><dd className="t-body-l">{typefaces}</dd></div>}
        </dl>
      </div>
      {(drawn || film) && (
        <div className="look__row">
          {drawn && <div ref={symbol} className="look__symbol" style={{ background: ground }}><Drawing fills={[inner, outer, colour]} /></div>}
          {film && <Film src={film} poster={getImageProps({ src: (screen ?? cover).src, alt: '', width: 1280, height: 800, quality: 85 }).props.src} label={`${client} website in use`} />}
        </div>
      )}
      {wide && <div className="look__wide" data-bend><Image src={wide.src} alt={wide.alt} fill quality={85} sizes="max(100vw, 178vh)" /></div>}
      {others.length > 0 && (
        <div className={`gallery${arrange ? ` gallery--${arrange}` : ''}`} style={{ '--count': others.length } as CSSProperties}>
          {others.map((g, i) => (
            <div key={g.src} className="gallery__image" data-open data-delay={arrange === 'row' ? i * 0.1 : undefined}>
              <Image src={g.src} alt={g.alt} fill quality={85} sizes={sizes(arrange, i, others.length)} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
