'use client';
// The end of a project is the start of the next one: its website grows out of the name of its
// client until it fills the window, ready to be opened. Then it lifts off the footer.
import { useRef, type CSSProperties } from 'react';
import Link from 'next/link';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ButtonFace } from '@/components/Button';
import { Screen } from '@/components/Screen';
import type { Project } from '@/content';
import { toneOn } from '@/content/colour';
import { prefersReducedMotion, scrollToY } from '@/engine';
import { usePage } from '@/engine/next';

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

export function NextProject({ project }: { project: Project }) {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const site = el.querySelector<HTMLElement>('.next')!, words = el.querySelector<HTMLElement>('.ending__words')!;
    let from = 0, small = 1, round = 0;
    const place = (progress: number) => {
      const way = smooth(clamp(progress / 0.86)), scale = small + (1 - small) * way;
      site.style.transform = way < 1 ? `translate3d(0, ${(from * (1 - way)).toFixed(1)}px, 0) scale(${scale.toFixed(4)})` : '';
      site.style.borderRadius = way < 1 ? `${((round * (1 - way)) / scale).toFixed(1)}px` : '';
      words.style.transform = `translate3d(0, ${(-from * way).toFixed(1)}px, 0)`; // the website pushes them out
      el.classList.toggle('is-open', way > 0.9);
    };
    const scroll = ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: (self) => place(self.progress),
      onRefresh: (self) => {
        from = words.offsetTop + words.offsetHeight + innerHeight * 0.06;
        small = innerWidth < innerHeight ? 0.8 : 0.72;
        round = Math.min(innerWidth, innerHeight) * 0.035;
        place(self.progress);
      },
    });
    const focus = () => { if (site.matches(':focus-visible')) scrollToY(scroll.end, true); }; // with the keyboard it is open at once
    site.addEventListener('focus', focus);
    return () => { site.removeEventListener('focus', focus); [site, words].forEach((e) => e.removeAttribute('style')); el.classList.remove('is-open'); };
  });

  const { slug, client, title, colour } = project;
  return (
    <section ref={root} className={`ending ${toneOn(colour)}`} style={{ '--colour': colour } as CSSProperties} aria-label="Next project" data-bend>
      <div className="ending__stage">
        <div className="ending__words" aria-hidden="true"><p className="t-h5">Next project</p><p className="t-h1">{client}</p></div>
        <Link className="next" href={`/work/${slug}`} data-corner={colour}>
          <Screen project={project} />
          <div className="window__plate">
            <p className="window__top t-label c-muted"><span>Next project</span><span>{client}</span></p>
            <h2 className="t-h4">{title}</h2>
            <p className="btn btn--blue"><ButtonFace>View project</ButtonFace></p>
          </div>
        </Link>
      </div>
    </section>
  );
}
