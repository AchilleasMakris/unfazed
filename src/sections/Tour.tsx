'use client';
// What a website does, one sentence at a time. A window stands still on the client's colour. With
// each sentence the next part of the website comes up in it, and the camera moves to the place that
// the sentence is about.
import { useRef, type CSSProperties } from 'react';
import { getImageProps } from 'next/image';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { toneOn } from '@/content/colour';
import type { Part, Picture } from '@/content/types';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { curlAway } from './curl';

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

const STAY = 0.5; // of a step each part stands still, then the next one comes

function View({ part: { picture, phone, look }, phones }: { part: Part; phones: boolean }) {
  const sized = ({ src, alt, width, height }: Picture, sizes: string) => getImageProps({ src, alt, width, height, quality: 85, sizes, loading: 'lazy' }).props;
  const tall = phones && phone && sized(phone, '(max-width: 809px) 80vw, 50vw');
  return (
    <div className="part__view"><picture>
      {tall && <source media="(max-aspect-ratio: 4/5)" srcSet={tall.srcSet} sizes={tall.sizes} />}
      {/* eslint-disable-next-line jsx-a11y/alt-text -- the text comes from getImageProps */}
      <img {...sized(picture, '(max-aspect-ratio: 4/5) 95vw, min(84vw, 150vh)')} style={look && { transformOrigin: `${look[0]}% ${look[1]}%` }} />
    </picture></div>
  );
}

export function Tour({ parts, colour }: { parts: readonly Part[]; colour?: string }) {
  const root = useRef<HTMLElement>(null);
  const phones = parts.every((p) => p.phone); // or a window that stands up shows the computer in all of them

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const stage = el.querySelector<HTMLElement>('.tour__stage')!, upright = matchMedia('(max-aspect-ratio: 4/5)');
    const steps = [...el.querySelectorAll<HTMLElement>('.part')].map((step, i) => ({
      view: step.querySelector<HTMLElement>('.part__view')!, frame: step.querySelector('picture')!, image: step.querySelector('img')!, text: step.querySelector<HTMLElement>('.part__text')!,
      bar: el.querySelectorAll<HTMLElement>('.tour__bars i')[i], zoom: parts[i].look?.[2] ?? 1,
    }));
    const last = steps.length - 1;
    let bend = 0;

    const open = (part: number) => (part < 1 ? `inset(${((1 - part) * 100).toFixed(2)}% 0px 0px 0px round ${Math.round(bend * (1 - part))}px 0px 0px 0px)` : '');
    const place = (progress: number) => {
      const at = progress * (last + STAY);
      steps.forEach(({ view, frame, image, text, bar, zoom }, i) => {
        const way = i ? clamp((at - i + 1 - STAY) / (1 - STAY)) : 1;
        const first = smooth(clamp(way / 0.78)), up = smooth(clamp((way - 0.22) / 0.78)); // the client's colour comes up first, then the picture
        const under = i < last ? smooth(clamp((at - i - STAY) / (1 - STAY) / 0.78)) : 0; // how far the next one covers it
        const near = 1 + (zoom - 1) * smooth(clamp((at - i + (i ? 0.2 : 0)) / 0.6)) * (upright.matches && phones ? 0 : 1); // a picture of a phone is read as a whole
        view.style.visibility = first > 0 && under < 1 ? 'visible' : 'hidden';
        view.style.clipPath = open(first);
        frame.style.clipPath = open(up);
        image.style.transform = `translate3d(0, ${((1 - up) * 30 - under * 10).toFixed(2)}%, 0) scale(${near.toFixed(4)})`;
        const come = i ? smooth(clamp((at - i + 0.28) / 0.26)) : 1, go = i < last ? smooth(clamp((at - i - STAY) / 0.24)) : 0;
        text.style.opacity = (come * (1 - go)).toFixed(3);
        text.style.transform = `translate3d(0, ${((1 - come) * 2.5 - go * 2.5).toFixed(3)}rem, 0)`;
        bar.style.transform = `scaleX(${clamp(progress * steps.length - i).toFixed(3)})`;
      });
    };
    ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: (self) => place(self.progress),
      onRefresh: (self) => { bend = Math.min(steps[0].view.offsetWidth, steps[0].view.offsetHeight) * 0.6; place(self.progress); },
    });
    curlAway(stage, el, 'left');
    return () => steps.forEach(({ view, frame, image, text, bar }) => {
      image.style.transform = '';
      [view, frame, text, bar].forEach((e) => e.removeAttribute('style'));
    });
  });

  return (
    <section ref={root} className={`tour ${toneOn(colour)}${phones ? ' has-phones' : ''}`} style={{ '--colour': colour, '--steps': parts.length } as CSSProperties} aria-labelledby="tour-title" data-bend>
      <div className="tour__stage">
        <h2 id="tour-title" className="tour__title t-h5">What the site does</h2>
        <ol className="tour__parts">
          {parts.map((part) => <li key={part.text} className="part"><p className="part__text">{part.text}</p><View part={part} phones={phones} /></li>)}
        </ol>
        <div className="tour__bars" aria-hidden="true">{parts.map((p) => <span key={p.text}><i /></span>)}</div>
      </div>
    </section>
  );
}
