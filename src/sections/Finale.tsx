'use client';
// The end of a page. The blue panel fills the window with an invitation, then the camera moves back:
// the panel was the corner of the symbol all along, and the footer lies behind it.
import { useRef } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Button } from '@/components/Button';
import { prefersReducedMotion, scrollToY } from '@/engine';
import { usePage } from '@/engine/next';
import { between, insideCorner, symbolSheet, viewOf, type View } from './camera';

const ease = gsap.parseEase('power1.inOut');
const STILL = 0.28; // the first part of the way, in which the invitation stands still

export function Finale({ first = 'Let’s work', second = 'together' }: { first?: string; second?: string }) {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current, page = document.documentElement;
    if (!el || prefersReducedMotion()) return;
    const find = <T extends Element>(selector: string) => el.querySelector<T & HTMLElement>(selector)!;
    const stage = find('.finale__stage'), title = find('.finale__title'), side = find('.finale__side');
    const footer = document.querySelector<HTMLElement>('.footer')!, mark = footer.querySelector<SVGSVGElement>('.footer__mark')!;
    const sheet = symbolSheet(find<HTMLCanvasElement>('canvas'), '#1e222b');
    page.classList.add('has-finale'); // puts the footer behind this panel
    let near: View | undefined, far: View, tiny = false;

    const place = (scrolled: number) => {
      if (!near) return; // not measured yet: the page can open at its end
      const progress = Math.max(0, (scrolled - STILL) / (1 - STILL));
      const view = between(near, far, ease(progress)), size = view.scale / near.scale;
      el.classList.toggle('is-moving', progress > 0);
      el.classList.toggle('is-over', progress > 0.2);
      sheet.paint(view, progress > 0);
      // The words are printed on the blue.
      title.style.transform = progress > 0 ? `matrix(${size.toFixed(5)}, 0, 0, ${size.toFixed(5)}, ${(view.x - near.x * size).toFixed(2)}, ${(view.y - near.y * size).toFixed(2)})` : '';
      title.style.opacity = tiny && progress > 0 ? Math.min(1, Math.max(0, (0.75 - progress) / 0.25)).toFixed(3) : '';
      side.style.opacity = progress > 0 ? Math.max(0, 1 - progress / 0.16).toFixed(3) : '';
    };
    const measure = () => {
      const box = stage.getBoundingClientRect();
      near = insideCorner(box.width, box.height);
      far = viewOf(mark, footer.getBoundingClientRect());
      sheet.size(box.width, box.height);
      title.style.transformOrigin = `${-title.offsetLeft}px ${-title.offsetTop}px`; // the corner of the window
      tiny = (parseFloat(getComputedStyle(title).fontSize) * far.scale) / near.scale < 16; // too small to read at the end
    };
    const scroll = ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: (self) => place(self.progress), onRefresh: (self) => { measure(); place(self.progress); } });
    gsap.fromTo(el, { '--bend': () => `${Math.round(Math.min(innerWidth, innerHeight) * 0.6)}px` }, {
      '--bend': '0px', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 10%', scrub: true, invalidateOnRefresh: true },
    });

    const focus = (e: FocusEvent) => { if ((e.target as Element).matches(':focus-visible')) scrollToY(scroll.start, true); };
    el.addEventListener('focusin', focus);
    return () => {
      el.removeEventListener('focusin', focus);
      el.classList.remove('is-moving', 'is-over');
      page.classList.remove('has-finale');
      title.removeAttribute('style');
      side.removeAttribute('style');
    };
  });

  return (
    <section ref={root} className="finale">
      <div className="finale__stage">
        <div className="finale__panel on-blue">
          <canvas aria-hidden="true" />
          <h2 className="finale__title t-display"><Link href="/contact" tabIndex={-1}><span data-text="rise">{first}</span> <span data-text="rise" data-delay="0.12">{second}<span className="c-accent">.</span></span></Link></h2>
          <div className="finale__side">
            <p className="t-body-l">Tell us what you are building. We reply within one working day with next steps, timing and a first estimate.</p>
            <Button href="/contact" tone="dark">Start a project</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
