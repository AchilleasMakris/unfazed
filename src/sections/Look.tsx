'use client';
// The design of a website: its colours run through the lanes of our symbol, next to a film of the
// website, and places of it that are worth a closer look.
import { useRef } from 'react';
import Image, { getImageProps } from 'next/image';
import { gsap } from 'gsap';
import { Drawing, DRAWN, UNDRAWN } from '@/components/Drawing';
import { Film } from '@/components/Film';
import { Title } from '@/components/Title';
import type { Project } from '@/content';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

export function Look({ project: { client, colour = '#8aa4ff', colours, typefaces, film, screen, cover, gallery } }: { project: Project }) {
  const symbol = useRef<HTMLDivElement>(null);
  const [ground, inner = ground, outer = inner] = colours;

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
      {(ground || film) && (
        <div className="look__row">
          {ground && <div ref={symbol} className="look__symbol" style={{ background: ground }}><Drawing fills={[inner, outer, colour]} /></div>}
          {film && <Film src={film} poster={getImageProps({ src: (screen ?? cover).src, alt: '', width: 1280, height: 800, quality: 85 }).props.src} label={`${client} website in use`} />}
        </div>
      )}
      {gallery.length > 0 && (
        <div className="gallery">
          {gallery.map((g, i) => (
            <div key={g.src} className="gallery__image" data-open>
              <Image src={g.src} alt={g.alt} fill quality={85} sizes={i === 0 ? '(max-width: 1440px) 98vw, 1416px' : '(max-width: 809px) 96vw, (max-width: 1440px) 49vw, 702px'} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
