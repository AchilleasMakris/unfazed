'use client';
import { useRef } from 'react';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { TextLink } from '@/components/Button';
import { href, type Dict } from '@/content';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

/** One sentence that lights up word by word at reading speed. */
export function Statement({ dict }: { dict: Pick<Dict, 'lang' | 'statement'> }) {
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

  return (
    <section className="statement section" data-theme="night">
      <div className="wrap grid">
        <p ref={ref} className="statement__text display t-xl">{dict.statement.text}</p>
        <div className="statement__link" data-reveal>
          <TextLink href={href(dict.lang, '/studio')}>{dict.statement.link}</TextLink>
        </div>
      </div>
    </section>
  );
}
