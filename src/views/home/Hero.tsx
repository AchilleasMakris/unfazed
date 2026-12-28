'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Bend } from '@/bend/Bend';
import type { Sculpture } from '@/bend/sculpture';
import { ButtonLink } from '@/components/Button';
import { Lines } from '@/components/Lines';
import { href, inkOn, site, type Dict, type Project } from '@/content';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

const HOLD = 5200; // how long each client keeps the corner, in ms
const BLUE = '#8AA4FF';

/** The window is the symbol. While nobody touches anything, the corner passes from client to client. */
export function Hero({ dict, projects }: { dict: Pick<Dict, 'lang' | 'hero' | 'nav'>; projects: Pick<Project, 'slug' | 'client' | 'corner'>[] }) {
  const { lang, hero } = dict;
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current!;
    if (prefersReducedMotion()) return;
    const canvas = el.querySelector('canvas')!;
    const stage = el.querySelector<HTMLElement>('.hero__stage')!;
    const names = [...el.querySelectorAll<HTMLElement>('[data-corner-name]')];
    let sculpture: Sculpture | null = null;
    let alive = true;
    let index = 0;
    let visible = true;

    const show = (i: number) => {
      const colour = i === 0 ? BLUE : projects[i - 1].corner;
      sculpture?.repaint(colour);
      const ink = inkOn(colour);
      gsap.delayedCall(0.55, () => {
        stage.style.setProperty('--corner-ink', ink);
        names.forEach((n, j) => n.classList.toggle('is-on', j === i));
        el.querySelector('.hero__names')?.setAttribute('data-on', String(i));
      });
    };
    const timer = gsap.delayedCall(HOLD / 1000 - 1.4, function next() {
      if (visible && !document.hidden && !el.querySelector('.hero__corner:hover, .hero__corner:focus-within')) {
        index = (index + 1) % (projects.length + 1);
        show(index);
      }
      timer.restart(true);
      timer.delay(HOLD / 1000);
    });
    timer.pause();

    // The shader loads after the page is usable. The flat symbol is already there.
    import('@/bend/sculpture').then(({ createSculpture }) => {
      if (!alive) return;
      sculpture = createSculpture(stage, canvas, BLUE);
      if (!sculpture) return;
      el.classList.add('has-gl');
      sculpture.setActive(visible);
      sculpture.repaint(BLUE, 2.4);
      timer.play();
    });

    const st = ScrollTrigger.create({
      trigger: el, start: 'top bottom', end: 'bottom top',
      onToggle: (s) => { visible = s.isActive; sculpture?.setActive(visible); },
    });
    gsap.to(el.querySelector('.hero__type'), {
      yPercent: -14, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
    });
    return () => { alive = false; timer.kill(); st.kill(); sculpture?.destroy(); el.classList.remove('has-gl'); };
  });

  return (
    <section ref={root} className="hero" data-theme="night">
      <div className="hero__stage">
        <Bend />
        <canvas className="hero__gl" aria-hidden="true" />
        <div className="hero__type wrap">
          <h1 className="display t-hero"><Lines lines={hero.title} intro /></h1>
        </div>
        <div className="hero__corner wrap">
          <p className="hero__intro intro" style={{ '--d': 420 } as React.CSSProperties}>{hero.intro}</p>
          <div className="intro" style={{ '--d': 520 } as React.CSSProperties}>
            <ButtonLink href={href(lang, '/contact')} tone="solid" className="btn--night">{hero.cta}</ButtonLink>
          </div>
          <div className="hero__who small intro" style={{ '--d': 620 } as React.CSSProperties}>
            <span>{hero.corner}</span>
            <span className="hero__names" data-on="0">
              <span data-corner-name className="is-on">{site.name}</span>
              {projects.map((p) => (
                <Link key={p.slug} data-corner={p.corner} data-corner-name href={href(lang, `/work/${p.slug}`)}>{p.client}</Link>
              ))}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
