'use client';
// The work on the homepage: the whole window becomes each client's website, one after another. The
// next one comes in behind the bend of the symbol, with the client's colour in front.
import { useRef, type CSSProperties } from 'react';
import Link from 'next/link';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ButtonFace } from '@/components/Button';
import { Screen } from '@/components/Screen';
import type { Project } from '@/content';
import { prefersReducedMotion, scrollToY } from '@/engine';
import { usePage } from '@/engine/next';

const LEAD = 0.14; // how far the colour runs ahead of the website
const HOLD = 0.35; // the part of each turn in which nothing moves

export function Windows({ projects }: { projects: readonly Project[] }) {
  const root = useRef<HTMLDivElement>(null);

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const items = [...el.querySelectorAll<HTMLElement>('.window')];
    const layers = items.map((item) => ({ item, colour: item.children[0] as HTMLElement, view: item.children[1] as HTMLElement, image: item.querySelector('img')! }));
    const turns = items.length - 1;
    const stage = items[0].parentElement!;
    let w = 0, h = 0, r = 0;

    // Everything below and to the right of a bend that travels from the bottom right to the top left.
    const bend = (k: number) => {
      const past = 1 - Math.max(0, Math.min(1.3, k)); // goes on until the round corner has left the window
      return `inset(${(past * h).toFixed(1)}px 0px 0px ${(past * w).toFixed(1)}px round ${r}px 0px 0px 0px)`;
    };
    const place = (progress: number) => {
      const at = progress * turns;
      layers.forEach(({ item, colour, view, image }, i) => {
        const turn = Math.max(0, Math.min(1, (at - (i - 1) - HOLD / 2) / (1 - HOLD))); // how far this one has come in
        const next = Math.max(0, Math.min(1, (at - i - HOLD / 2) / (1 - HOLD))); // how far the next one covers it
        const k = turn * (1.3 + LEAD);
        if (i) {
          item.style.opacity = turn > 0 && next < 1 ? '1' : '0'; // clear, not hidden, so the keyboard still finds it
          colour.style.clipPath = bend(k);
          view.style.clipPath = bend(k - LEAD);
        } else item.style.opacity = next < 1 ? '1' : '0';
        // It settles as it comes in. As it leaves, it grows a little more than it moves, so no edge shows.
        const drift = (-5 * next).toFixed(3);
        image.style.transform = `translate3d(${drift}%, ${drift}%, 0) scale(${(1 + 0.07 * next + (i ? 0.12 * (1 - turn) : 0)).toFixed(4)})`;
      });
    };
    const measure = () => { w = stage.clientWidth; h = stage.clientHeight; r = Math.round(Math.min(w, h) * 0.62); };

    // The first website grows from a card to the whole window.
    const grow = (k: number) => { stage.style.clipPath = k < 1 ? `inset(${((1 - k) * 9).toFixed(2)}% ${((1 - k) * 7).toFixed(2)}% 0% round ${((1 - k) * 28).toFixed(1)}px)` : ''; };
    ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'top top', scrub: true, onUpdate: (self) => grow(self.progress), onRefresh: (self) => grow(self.progress) });
    if (!turns) return;
    const scroll = ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom',
      onUpdate: (self) => place(self.progress),
      onRefresh: (self) => { measure(); place(self.progress); },
    });

    // With the keyboard, the website that has the focus comes to the front.
    const focus = (e: FocusEvent) => {
      const i = items.findIndex((item) => item.contains(e.target as Node));
      if ((e.target as Element).matches(':focus-visible')) scrollToY(scroll.start + ((scroll.end - scroll.start) * i) / turns, true);
    };
    el.addEventListener('focusin', focus);
    return () => {
      el.removeEventListener('focusin', focus);
      stage.removeAttribute('style');
      layers.forEach((l) => Object.values(l).forEach((part) => part.removeAttribute('style')));
    };
  });

  return (
    <div ref={root} className="windows" style={{ '--turns': projects.length - 1 } as CSSProperties}>
      <ul className="windows__stage">
        {projects.map((project, i) => (
          <li key={project.slug} className="window">
            <div className="window__colour" style={{ '--colour': project.colour } as CSSProperties} />
            <Link className="window__view" href={`/work/${project.slug}`} data-corner={project.colour}>
              <Screen project={project} />
              <div className="window__plate">
                <p className="window__top t-label c-muted"><span>{project.client}</span><span aria-hidden="true">{i + 1} / {projects.length}</span></p>
                <h3 className="t-h4">{project.title}</h3>
                <p className="window__more btn btn--blue"><ButtonFace>View project</ButtonFace></p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
