'use client';
// The rules of the studio. The symbol has three parts and there are three rules: each rule draws its
// part while it is read, and with the last one the symbol is whole. On a wide window the two lanes
// come down from the founder's photo above, and flow into the symbol with the first two rules.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Drawing, DRAWN, UNDRAWN } from '@/components/Drawing';
import { Title } from '@/components/Title';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { stream } from './stream';

const RULES = [
  ['Same people, start to finish', 'The people in the pitch are the people doing the work. No handoffs, no account layers.'],
  ['One idea, defended hard', 'Every project gets one idea we can explain in a sentence, and every decision is checked against it.'],
  ['Built to be handed over', 'Toolkits, templates and an editable Framer site, so your team can run the brand without us.'],
] as const;

export function Rules() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current;
    if (!el) return;
    const still = prefersReducedMotion(), rules = [...el.querySelectorAll<HTMLElement>('.rule')];
    const parts: gsap.core.Tween[] = [];
    const brushes = el.querySelectorAll('.drawing__brush');
    // On an upright window the symbol stands above the words, so each part is ready while they are still below it.
    const upright = matchMedia('(max-width: 1199.98px) and (max-aspect-ratio: 1/1)');
    const during = (trigger: Element, from: number, to: number, uprightTo: number) => ({ trigger, start: () => `top ${upright.matches ? 92 : from}%`, end: () => `top ${upright.matches ? uprightTo : to}%`, scrub: true, invalidateOnRefresh: true });
    if (!still) rules.forEach((rule, i) => {
      // Where the lanes come from above, their two parts are drawn from the top.
      const from = { ...UNDRAWN, strokeDashoffset: () => (i < 2 && !upright.matches ? -1 : 1) * UNDRAWN.strokeDashoffset };
      parts.push(gsap.fromTo(brushes[i], from, { ...DRAWN, ease: 'none', scrollTrigger: during(rule, 82, 38, 58) }));
      gsap.fromTo(rule, { '--lit': 0 }, { '--lit': 1, ease: 'none', scrollTrigger: during(rule, 82, 52, 66) });
    });

    const photo = document.querySelector<HTMLElement>('.portrait__photo'), figure = el.querySelector<HTMLElement>('.rules__figure')!, svg = el.querySelector<SVGSVGElement>('.rules__lanes')!;
    if (!photo) return;
    let run: ReturnType<typeof stream> | undefined, top = 0, end = 0;
    const flow = (scroll: number) => {
      if (still) return run?.(Infinity);
      const above = Math.max(0, top - scroll) + end; // of the lanes, between the top of the window and the symbol
      // Counted here, because on a jump upwards the triggers of the rules still have their old progress.
      const read = parts.slice(0, 2).map(({ scrollTrigger: { start, end: ready } = { start: 0, end: 1 } }) => gsap.utils.clamp(0, 1, (scroll - start) / (ready - start)));
      run?.(scroll + innerHeight * 0.62 - top, read.map((done) => (done > 0 ? (1 - done) * above : undefined)));
    };
    ScrollTrigger.create({
      trigger: photo, start: 'top bottom', endTrigger: el, end: 'bottom top', onUpdate: (self) => flow(self.scroll()),
      onRefresh: (self) => {
        run = undefined;
        if (upright.matches) return;
        // The figure can be held in place just now, so its height on the page comes from the section.
        const box = figure.getBoundingClientRect(), at = photo.getBoundingClientRect(), symbol = el.querySelector('.drawing')!.getBoundingClientRect();
        const unit = Math.min(symbol.width / 119, symbol.height / 102), natural = still ? box.top : el.getBoundingClientRect().top + parseFloat(getComputedStyle(el).paddingTop);
        top = natural + self.scroll();
        end = symbol.top - box.top + (symbol.height - 102 * unit) / 2 + 2.6 * unit;
        run = stream(svg, { left: symbol.left - box.left + (symbol.width - 119 * unit) / 2 + 97 * unit, top: at.top - natural, right: document.documentElement.clientWidth - box.left, radius: parseFloat(getComputedStyle(photo).borderTopLeftRadius), unit, end }, innerHeight * 0.33);
        flow(self.scroll());
      },
    });
  });

  return (
    <section ref={root} className="rules" aria-labelledby="rules-title">
      <div className="rules__figure"><svg className="rules__lanes" aria-hidden="true" focusable="false"><path /><path /></svg><Drawing /></div>
      <div className="rules__text">
        <Title id="rules-title" className="t-h1">Three rules we never break</Title>
        <ol>
          {RULES.map(([title, text]) => <li key={title} className="rule"><h3 className="t-h2">{title}</h3><p className="t-body-l">{text}</p></li>)}
        </ol>
      </div>
    </section>
  );
}
