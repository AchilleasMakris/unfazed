'use client';
import Image, { type StaticImageData } from 'next/image';
import { useEffect, useRef } from 'react';
import { isCalm, prefersReducedMotion } from '@/engine';
import { focusRing } from '@/engine/env';

const SHUTS = 750; // milliseconds: as long as the drawing takes to go away, see styles/pages.css

/** The drawing on its plan. It is a picture, and it moves only while it is looked at: on a card, as long as the card is pointed at, focused or in the middle of a phone. */
export function Built({ src, name }: { src: StaticImageData; name: string }) {
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = root.current!, card = el.closest('.build');
    if (prefersReducedMotion()) return;
    let wanted = false, stop: (() => void) | undefined, timer: ReturnType<typeof setTimeout> | undefined;
    const end = () => { stop?.(); stop = undefined; };
    const start = async () => {
      const [{ live }, text] = await Promise.all([import('./plan-life'), fetch(src.src).then((r) => (r.ok ? r.text() : Promise.reject(r.status)))]);
      if (!wanted || stop || isCalm()) return;
      const svg = document.importNode(new DOMParser().parseFromString(text, 'image/svg+xml').documentElement, true) as unknown as SVGSVGElement;
      if (svg.nodeName !== 'svg') return;
      const picture = el.firstElementChild as HTMLElement;
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('preserveAspectRatio', `xMidYMid ${getComputedStyle(picture).objectFit === 'cover' ? 'slice' : 'meet'}`);
      el.append(svg);
      picture.style.visibility = 'hidden';
      const still = live(svg, name);
      stop = () => { still(); svg.remove(); picture.style.visibility = ''; };
    };
    const look = (on: boolean) => {
      if (on === wanted) return;
      wanted = on;
      clearTimeout(timer);
      if (!on) timer = setTimeout(end, SHUTS);
      else if (!stop) start().catch(() => {});
    };
    if (!card) {
      look(true);
      return () => { wanted = false; end(); };
    }
    let over = false, focused = false;
    const see = () => look(over || focused || card.classList.contains('is-built'));
    const point = (e: Event) => { over = e.type === 'pointerenter' && (e as PointerEvent).pointerType === 'mouse'; see(); };
    const focus = (e: Event) => { focused = e.type === 'focusin' && (e.target as Element).matches(focusRing()); see(); };
    const built = new MutationObserver(see);
    built.observe(card, { attributeFilter: ['class'] });
    const events = [['pointerenter', point], ['pointerleave', point], ['focusin', focus], ['focusout', focus]] as const;
    events.forEach(([name, run]) => card.addEventListener(name, run));
    return () => { wanted = false; clearTimeout(timer); built.disconnect(); events.forEach(([name, run]) => card.removeEventListener(name, run)); end(); };
  }, [src, name]);
  return <span ref={root} className="plan__built"><Image src={src} alt="" unoptimized loading="lazy" /></span>;
}
