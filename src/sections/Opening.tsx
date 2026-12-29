'use client';
// The start of the homepage. Scrolling moves into the blue corner of the symbol until it fills the
// window, and what the studio stands for lights up on it.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { Button } from '@/components/Button';
import { OnMount } from '@/components/OnMount';
import { CORNER, INNER, OUTER } from '@/components/symbol';
import { site } from '@/content/site';
import { prefersReducedMotion, scrollToY } from '@/engine';
import { usePage } from '@/engine/next';
import { Lanes } from './Lanes';

type View = { scale: number; x: number; y: number };

/** The largest part of the blue corner that has the shape of the window, in units of the symbol. */
function insideCorner(width: number, height: number): View {
  const right = 20.4, bottom = -0.6;
  let best = { scale: Infinity, left: 0 };
  for (let left = 1; left > -45; left -= 0.5) {
    const top = left >= 0 ? -97 : -78 + Math.sqrt(59 ** 2 - (left + 59) ** 2) + 0.6; // the edge of the bend
    const scale = Math.max(width / (right - left), height / (bottom - top));
    if (scale < best.scale) best = { scale, left };
  }
  return { scale: best.scale, x: width - right * best.scale, y: height - bottom * best.scale };
}

export function Opening() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  usePage(() => {
    const el = root.current, sheet = canvas.current, pen = sheet?.getContext('2d');
    if (!el || !sheet || !pen || prefersReducedMotion()) return;
    const stage = sheet.parentElement!, svg = stage.querySelector<SVGSVGElement>('.lanes svg')!;
    const lanes = new Path2D(`${INNER} ${OUTER}`), corner = new Path2D(CORNER);
    const at = { zoom: 0, cover: 0 };
    let from: View | undefined, to: View, ratio = 1;

    const measure = () => {
      const box = stage.getBoundingClientRect(), matrix = svg.getScreenCTM()!;
      from = { scale: matrix.a, x: matrix.e - box.left, y: matrix.f - box.top };
      to = insideCorner(box.width, box.height);
      // Sharp on good screens, never more pixels than an old computer can fill.
      ratio = Math.min(devicePixelRatio, 2, Math.sqrt(4e6 / (box.width * box.height)));
      sheet.width = Math.round(box.width * ratio);
      sheet.height = Math.round(box.height * ratio);
      draw();
    };
    // The flat shapes fade in over the living symbol first, then move in on one fixed point.
    const draw = () => {
      if (!from) return; // it is drawn as soon as it is measured
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, sheet.width, sheet.height);
      if (!at.cover) return;
      const scale = from.scale * (to.scale / from.scale) ** at.zoom;
      const part = (scale - from.scale) / (to.scale - from.scale);
      pen.setTransform(scale * ratio, 0, 0, scale * ratio, (from.x + (to.x - from.x) * part) * ratio, (from.y + (to.y - from.y) * part) * ratio);
      pen.globalAlpha = at.cover;
      pen.fillStyle = '#f1f2f5';
      pen.fill(lanes);
      pen.fillStyle = '#8aa4ff';
      pen.fill(corner);
    };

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

    // The blue curls away as it leaves.
    gsap.fromTo(stage, { clipPath: 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)' }, {
      clipPath: () => `inset(0px 0px 0px 0px round 0px 0px 0px ${Math.round(Math.min(innerWidth, innerHeight) * 0.6)}px)`,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'bottom bottom', end: 'bottom 30%', scrub: true, invalidateOnRefresh: true },
    });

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
        <canvas ref={canvas} aria-hidden="true" />
        <div className="promise on-blue">
          <h2 className="sr-only">The studio</h2>
          <p className="promise__text t-h1">An independent studio building brands that move. We turn sharp strategy into identities, websites and motion that people remember.</p>
          <div className="promise__end"><Button href="/contact" tone="dark">Get in touch</Button></div>
        </div>
      </div>
    </section>
  );
}
