'use client';
import { useEffect, useRef } from 'react';
import { scrollToY } from '@/engine';

/** The footer rests under the page, which lifts off it at the end. With the keyboard, the page lifts at once. */
export function Under({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const lift = (e: FocusEvent) => { if ((e.target as Element).matches(':focus-visible')) scrollToY(document.documentElement.scrollHeight - innerHeight, true); };
    el?.addEventListener('focusin', lift);
    return () => el?.removeEventListener('focusin', lift);
  }, []);
  return <div ref={ref} className="under"><footer className="footer">{children}</footer></div>;
}
