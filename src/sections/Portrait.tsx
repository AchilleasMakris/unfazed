'use client';
// The founder says hello. The two lanes of the symbol come in from the right, turn around the photo
// and lead past the facts into the first rule: there they become the symbol, see Rules.tsx. On an
// upright window they run down beside the words and end with them.
import { useRef } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Clock } from '@/components/Clock';
import { Title } from '@/components/Title';
import { site } from '@/content/site';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { stream } from './stream';

const UPRIGHT = '(max-width: 1199.98px) and (max-aspect-ratio: 1/1)';

export function Portrait({ launched, availability }: { launched: string; availability: string }) {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current;
    if (!el) return;
    const still = prefersReducedMotion();
    const photo = el.querySelector<HTMLElement>('.portrait__photo')!, svg = el.querySelector<SVGSVGElement>('.portrait__lanes')!, upright = matchMedia(UPRIGHT);
    let run: ReturnType<typeof stream> | undefined, start = 0;
    const flow = (scroll: number) => run?.(still ? Infinity : scroll + innerHeight * 0.62 - start);
    ScrollTrigger.create({
      trigger: el, start: 'top bottom', end: 'bottom top', onUpdate: (self) => flow(self.scroll()),
      onRefresh: (self) => {
        run = undefined;
        if (!upright.matches) return;
        const box = el.getBoundingClientRect(), at = photo.getBoundingClientRect(), radius = parseFloat(getComputedStyle(photo).borderTopLeftRadius);
        start = box.top + self.scroll();
        run = stream(svg, { left: at.left - box.left, top: at.top - box.top, right: box.width, radius, unit: (at.left - box.left - parseFloat(getComputedStyle(el).paddingLeft)) / 46, end: box.height }, innerHeight * 0.33);
        flow(self.scroll());
      },
    });
    if (still) return;

    // The photo comes in our colours, and its own colours open behind the bend.
    const colour = el.querySelector('.portrait__colour')!;
    const closed = () => `inset(100% 0px 0px 100% round ${Math.round(photo.offsetWidth * 0.9)}px 0px 0px 0px)`;
    gsap.fromTo(colour, { clipPath: closed }, { clipPath: 'inset(0% 0px 0px 0% round 0px 0px 0px 0px)', ease: 'none', scrollTrigger: { trigger: photo, start: 'top 62%', end: 'top 4%', scrub: true, invalidateOnRefresh: true } });
    el.querySelectorAll('.portrait__facts > div').forEach((fact) => gsap.fromTo(fact, { '--lit': 0 }, { '--lit': 1, ease: 'none', scrollTrigger: { trigger: fact, start: 'top 72%', end: 'top 56%', scrub: true } }));
  });

  const picture = (alt: string) => <Image src="/founder.jpg" alt={alt} fill sizes="(max-aspect-ratio: 1/1) 90vw, 66vw" quality={85} />;
  return (
    <section ref={root} className="portrait" aria-labelledby="portrait-title">
      <svg className="portrait__lanes" aria-hidden="true" focusable="false"><path /><path /></svg>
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
