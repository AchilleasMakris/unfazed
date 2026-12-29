'use client';
// The start of the homepage. Scrolling moves into the blue corner of the symbol until it fills the
// window, and what the studio stands for lights up on it.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { Button } from '@/components/Button';
import { OnMount } from '@/components/OnMount';
import { site } from '@/content/site';
import { prefersReducedMotion, scrollToY } from '@/engine';
import { usePage } from '@/engine/next';
import { between, insideCorner, symbolSheet, viewOf, type View } from './camera';
import { curlAway } from './curl';
import { Lanes } from './Lanes';

export function Opening() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current, canvas = el?.querySelector('canvas');
    if (!el || !canvas || prefersReducedMotion()) return;
    const stage = canvas.parentElement!, svg = stage.querySelector<SVGSVGElement>('.lanes svg')!;
    const sheet = symbolSheet(canvas, '#f1f2f5');
    const at = { zoom: 0, cover: 0 };
    let from: View | undefined, to: View;

    const measure = () => {
      const box = stage.getBoundingClientRect();
      from = viewOf(svg, box);
      to = insideCorner(box.width, box.height);
      sheet.size(box.width, box.height);
      draw();
    };
    // The flat shapes fade in over the living symbol first, then the camera moves in.
    const draw = () => { if (from) sheet.paint(between(from, to, at.zoom), at.cover); };

    const words = SplitText.create(el.querySelector('.promise__text'), { type: 'words', aria: 'none' }).words;
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: true, onRefresh: measure } })
      .to(at, { cover: 1, duration: 0.03, onUpdate: draw }, 0)
      .set(svg, { autoAlpha: 0 }, 0.03)
      .to(at, { zoom: 1, duration: 0.5, ease: 'power1.inOut', onUpdate: draw }, 0.03)
      .to('.hero__title', { y: '-16vh', opacity: 0, duration: 0.24, ease: 'power1.in' }, 0.02)
      .to('.hero__sign', { y: '-9vh', opacity: 0, duration: 0.16, ease: 'power1.in' }, 0.02)
      .to('.promise', { opacity: 1, duration: 0.05 }, 0.48)
      .set('.promise', { pointerEvents: 'auto' }, 0.85)
      .fromTo(words, { opacity: 0.16 }, { opacity: 1, duration: 0.05, stagger: { amount: 0.3 } }, 0.52)
      .fromTo('.promise__end', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.07 }, 0.85)
      .set({}, {}, 1);

    curlAway(stage, el);

    const focus = (e: FocusEvent) => { if ((e.target as Element).closest('.promise')) scrollToY(el.offsetTop + el.offsetHeight - innerHeight, true); };
    el.addEventListener('focusin', focus);
    return () => el.removeEventListener('focusin', focus);
  });

  return (
    <section ref={root} className="opening">
      <div className="opening__stage">
        <div className="hero">
          <Lanes />
          <div className="hero__title">
            <p className="t-body-l c-accent">Web design &amp; development</p>
            <OnMount className="t-hero" text="Κάθε brand θέλει το δικό του site" lang="el" dot="word" y={48} each={0.04} duration={0.75} />
          </div>
          <div className="hero__sign">
            <p className="t-body-l" lang="el">Είμαστε μικρό στούντιο. Σχεδιάζουμε και χτίζουμε κάθε site από την αρχή.</p>
            <Button href="/work">Explore work</Button>
            <div className="hero__bar t-label c-muted"><p>{site.place}</p><p>Scroll to explore</p></div>
          </div>
        </div>
        <canvas aria-hidden="true" />
        <div className="promise on-blue">
          <h2 className="sr-only">The studio</h2>
          <p className="promise__text t-h1">An independent studio building brands that move. We turn sharp strategy into identities, websites and motion that people remember.</p>
          <div className="promise__end"><Button href="/contact" tone="dark">Get in touch</Button></div>
        </div>
      </div>
    </section>
  );
}
