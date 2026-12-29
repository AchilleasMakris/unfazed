'use client';
// The founder says hello, next to the facts about the studio. The photo comes in our colours, and
// its own colours come up over them behind the curve.
import { useRef } from 'react';
import Image from 'next/image';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Clock } from '@/components/Clock';
import { Title } from '@/components/Title';
import { site } from '@/content/site';
import { prefersReducedMotion } from '@/engine';
import { sheet } from '@/engine/curve';
import { usePage } from '@/engine/next';

export function Portrait({ launched, availability }: { launched: string; availability: string }) {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const photo = el.querySelector<HTMLElement>('.portrait__photo')!, colour = el.querySelector<HTMLElement>('.portrait__colour')!;
    const open = (self: ScrollTrigger) => { colour.style.clipPath = sheet(self.progress, photo.offsetWidth, photo.offsetHeight); };
    ScrollTrigger.create({ trigger: photo, start: 'top 45%', end: 'top -15%', onUpdate: open, onRefresh: open });
    return () => { colour.style.clipPath = ''; };
  });

  const picture = (alt: string) => <Image src="/founder.jpg" alt={alt} fill sizes="(max-aspect-ratio: 1/1) 100vw, 66vw" quality={85} />;
  return (
    <section ref={root} className="portrait on-surface" aria-labelledby="portrait-title">
      <div className="portrait__photo">
        <div className="portrait__ours">{picture(`${site.founder}, ${site.role}`)}</div>
        <div className="portrait__colour">{picture('')}</div>
      </div>
      <div className="portrait__words">
        <Title id="portrait-title" className="t-h2">{site.note[0].replace(/\.$/, '')}</Title>
        <div className="portrait__note t-body-l">{site.note.slice(1).map((line) => <p key={line}>{line}</p>)}</div>
        <p className="portrait__name"><span className="t-h5">{site.founder}</span> <span className="t-label c-muted">{site.role}</span></p>
      </div>
      <dl className="portrait__facts t-body-l">
        <div><dt className="t-label c-muted">Studio</dt><dd>{site.place}, since {site.founded}</dd></div>
        <div><dt className="t-label c-muted">Local time</dt><dd><Clock /></dd></div>
        <div><dt className="t-label c-muted">Brands launched</dt><dd>{launched}</dd></div>
        <div><dt className="t-label c-muted">Next free slot</dt><dd>{availability}</dd></div>
      </dl>
    </section>
  );
}
