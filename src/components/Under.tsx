'use client';
import { useEffect, useRef } from 'react';
import { scrollToY } from '@/engine';

/** The footer rests under the page, which lifts off it at the end. With the keyboard, the page lifts at once. */
export function Under({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const lift = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (!el || !target.matches(':focus-visible')) return;
      const end = document.documentElement.scrollHeight - innerHeight, footer = el.firstElementChild!.getBoundingClientRect(), box = target.getBoundingClientRect();
      // In a window that is lower than the footer, only as far as the link that has the focus.
      const rest = Math.max(0, footer.height - (box.bottom - footer.top) - innerHeight * 0.3);
      scrollToY(footer.height > innerHeight ? end - Math.min(rest, footer.height - innerHeight) : end, true);
    };
    el?.addEventListener('focusin', lift);
    return () => el?.removeEventListener('focusin', lift);
  }, []);
  return <div ref={ref} className="under"><footer className="footer">{children}</footer></div>;
}
