'use client';
// Next.js App Router adapter. Render <Engine setup={…} /> once, as the LAST child of <body> in the
// root layout (React runs child effects first, so page components register before the engine boots).
// `setup` (the page transition) must come from a client module. Internal links, plain <a> or
// next/link, get the page change by themselves. Back and forward have none.
import { use, useEffect, useRef, useSyncExternalStore } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { awaitPage, boot, endGlide, enter, hold, jumpToHash, leave, onPage, scrollToY, type PageFn } from './index';

/** Next changes pages in a React transition: it prepares the new one while the old one stays. Here it
 *  waits until the old page may go, see turn.ts. So nothing is torn down before the next page is there. */
export function Gate() {
  const waiting = hold(usePathname());
  if (waiting) use(waiting);
  return null;
}

export function Engine({ setup }: { setup?: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const shown = useRef(pathname); // the page on the screen: the address can already be a step ahead
  const leaving = useRef(false);
  const popped = useRef(false);
  const below = useRef(false); // the link stood in the footer, below the page

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { boot(setup); }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest('a');
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === shown.current) {
        // A link to the page that is open goes back to its start, or to a section of it. Next learns the
        // new address through pushState. A step that the browser makes by itself would be lost on "back".
        e.preventDefault();
        if (url.href !== location.href) history[url.hash ? 'pushState' : 'replaceState'](null, '', url);
        if (url.hash) jumpToHash(true);
        else scrollToY(0);
        return;
      }
      e.preventDefault(); // next/link sees this and stands down
      // Someone who changes their mind while the next page loads gets the last one.
      leaving.current = true;
      below.current = !!a.closest('.footer');
      document.dispatchEvent(new Event('unfazed:navigate'));
      leave(shown.current, a);
      router.push(url.pathname + url.search + url.hash, { scroll: false });
    };
    // Also fires for links to a section of the same page. Those need nothing here.
    const onPop = () => {
      popped.current = location.pathname !== shown.current;
      awaitPage(popped.current);
      if (popped.current) endGlide(); // or it carries on into the page that comes back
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
    if (below.current && !back) document.getElementById('main')?.focus({ preventScroll: true }); // the keyboard starts at the top too
    below.current = false;
  }, [pathname]);

  return null;
}

const never = () => () => {};
/** False in the HTML and true from the moment scripts run, for what only a script can undo. */
export const useScripts = () => useSyncExternalStore(never, () => true, () => false);

/** Component-level page code: runs when the page is ready, reverted on leave. */
export function usePage(fn: PageFn) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => onPage(fn), []);
}
