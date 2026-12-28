'use client';
import { useRef } from 'react';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

/** Text that lights up word by word at reading speed. For night sections. */
export function Brighten({ children, className = '' }: { children: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  usePage(() => {
    const el = ref.current!;
    if (prefersReducedMotion()) return;
    const split = SplitText.create(el, { type: 'words', wordsClass: 'word' });
    gsap.fromTo(split.words, { color: '#5d6270' }, {
      color: '#f1f2f5', stagger: 0.1, duration: 0.3, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 48%', scrub: 0.4 },
    });
  });

  return <p ref={ref} className={className}>{children}</p>;
}
