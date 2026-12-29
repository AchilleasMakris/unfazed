'use client';
// How the studio works: one page of a real website in five states, from the first words to the live
// page. The stage holds while the visitor scrolls. Each state comes up over the one before behind the
// curve, and its text lights up. On an upright window one text stands below the picture at a time.
import { useRef, type CSSProperties } from 'react';
import Image from 'next/image';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Title } from '@/components/Title';
import { steps } from '@/content/services';
import { prefersReducedMotion } from '@/engine';
import { sheet } from '@/engine/curve';
import { usePage } from '@/engine/next';

const PICTURES = ['stage-1.png', 'stage-2.png', 'stage-3.png', 'stage-4.jpg', 'stage-5.jpg'];
const STAY = 0.45; // of a step each state stands alone, then the next one comes

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

export function Method() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const frame = el.querySelector<HTMLElement>('.method__window')!, last = PICTURES.length - 1;
    const pictures = [...frame.children] as HTMLElement[], texts = [...el.querySelectorAll<HTMLElement>('.method__step')], bars = [...el.querySelectorAll<HTMLElement>('.method__bars i')];
    let w = 0, h = 0, held = true;
    const place = (progress: number) => {
      const at = held ? progress * (last + STAY) : last + STAY; // a phone on its side has no room to hold it
      const come = (i: number) => (i ? smooth(clamp((at - i + 1 - STAY) / (1 - STAY))) : 1);
      pictures.forEach((picture, i) => {
        const way = come(i);
        picture.style.visibility = way > 0 && (i === last || come(i + 1) < 1) ? 'visible' : 'hidden';
        picture.style.clipPath = sheet(way, w, h);
      });
      texts.forEach((text, i) => text.style.setProperty('--on', held ? clamp(Math.min((come(i) - 0.4) / 0.3, i < last ? (0.6 - come(i + 1)) / 0.3 : 1)).toFixed(3) : '1'));
      bars.forEach((bar, i) => { bar.style.transform = `scaleX(${clamp((at - i) / (i < last ? 1 : STAY)).toFixed(3)})`; });
    };
    ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: (self) => place(self.progress),
      onRefresh: (self) => { w = frame.offsetWidth; h = frame.offsetHeight; held = el.offsetHeight > innerHeight * 1.5 && getComputedStyle(el.firstElementChild!).position === 'sticky'; place(self.progress); },
    });
    return () => [...pictures, ...texts, ...bars].forEach((e) => e.removeAttribute('style'));
  });

  return (
    <section ref={root} className="method on-light" aria-labelledby="method-title" style={{ '--stages': steps.length } as CSSProperties}>
      <div className="method__stage">
        <div className="method__head">
          <Title id="method-title" className="t-h1">Studio method</Title>
          <p className="t-body-l c-muted">Five clear stages, one small team. You always know what happens next and why.</p>
        </div>
        <div className="method__window" aria-hidden="true">
          {PICTURES.map((file) => <div key={file}><Image src={`/method/${file}`} alt="" fill quality={85} sizes="(max-aspect-ratio: 1/1) 96vw, 56vw" /></div>)}
        </div>
        <div className="method__bars" aria-hidden="true">{steps.map(({ name }) => <span key={name}><i /></span>)}</div>
        <ol className="method__steps">
          {steps.map(({ name, text, time }) => (
            <li key={name} className="method__step">
              <h3 className="t-h5">{name}</h3>
              <p className="t-body">{text}</p>
              <p className="t-label c-muted">{time}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
