'use client';
// Next.js App Router adapter. Render <Engine setup={…} /> once, as the LAST child of <body> in the
// root layout (React runs child effects first, so page components register before the engine boots).
// `setup` (the page transition) must come from a client module. Internal links, plain <a> or
// next/link, get the leave → push → enter transition by themselves. Back and forward have none.
import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { boot, cleanup, enter, leave, onPage, scrollToTop, type PageFn } from './index';

export function Engine({ setup }: { setup?: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const shown = useRef(pathname); // the page on the screen: the address can already be a step ahead
  const leaving = useRef(false);
  const popped = useRef(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { boot(setup); }, []);

  useEffect(() => {
    const onClick = async (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest('a');
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === shown.current) {
        // A link to the page that is open goes back to its start. Links to a section are left alone.
        if (!url.hash) { e.preventDefault(); if (location.hash) history.replaceState(null, '', url); scrollToTop(); }
        return;
      }
      e.preventDefault(); // next/link sees this and stands down
      if (leaving.current) return;
      leaving.current = true;
      const href = url.pathname + url.search + url.hash;
      router.prefetch(href);
      document.getElementById('curtain')?.style.setProperty('--corner', a.dataset.corner || 'var(--blue)');
      document.dispatchEvent(new Event('unfazed:navigate'));
      if (!(await leave())) return; // back or forward was pressed meanwhile
      cleanup();
      router.push(href, { scroll: false });
    };
    // Also fires for links to a section of the same page. Those need nothing here.
    const onPop = () => {
      popped.current = location.pathname !== shown.current;
      if (!leaving.current) return;
      // Going back cancels a page change that is under way.
      leaving.current = false;
      enter({ transition: false, scrollTop: false });
    };
    document.addEventListener('click', onClick, true);
    addEventListener('popstate', onPop);
    return () => {
      document.removeEventListener('click', onClick, true);
      removeEventListener('popstate', onPop);
    };
  }, [router]);

  useEffect(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    const back = popped.current;
    popped.current = false;
    leaving.current = false;
    enter({ transition: !back, scrollTop: !back });
  }, [pathname]);

  return null;
}

/** Component-level page code: runs when the page is ready, reverted on leave. */
export function usePage(fn: PageFn) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => onPage(fn), []);
}
