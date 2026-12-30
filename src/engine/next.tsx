'use client';
// Next.js App Router adapter. Render <Engine /> once, as the LAST child of <body> in the
// root layout (React runs child effects first, so page components register before the engine boots).
// Internal links, plain <a> or next/link, get the page change by themselves. Back and forward have none.
import { use, useEffect, useRef, useSyncExternalStore } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { awaitPage, boot, endGlide, enter, finish, goAway, hold, jumpToHash, leave, menuGoes, onPage, scrollToY, type PageFn } from './index';

/** Next changes pages in a React transition: it prepares the new one while the old one stays. Here it
 *  waits until the old page may go, see turn.ts. So nothing is torn down before the next page is there.
 *  It stands in the page (OnMount.tsx): outside of it, it would only know that the address changes. */
export function Gate() {
  const waiting = hold(usePathname());
  if (waiting) use(waiting);
  return null;
}

/** During a page change a picture of the page lies over the window, so a click arrives nowhere. The menu stays in its place meanwhile and has to answer. */
const menuAt = ({ clientX: x, clientY: y }: MouseEvent) => menuGoes() ? undefined : [...document.querySelectorAll<HTMLElement>('.nav a, #menu-button')].find((el) => {
  const box = el.getBoundingClientRect();
  return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom && getComputedStyle(el).visibility === 'visible';
});

export function Engine() {
  const router = useRouter();
  const pathname = usePathname();
  const shown = useRef(pathname); // the page on the screen: the address can already be a step ahead
  const leaving = useRef(false);
  const popped = useRef(false);
  const below = useRef(false); // the link stood in the footer, below the page

  useEffect(() => { boot(); return finish; }, []); // the page that says the site broke has no engine, and a change must not wait for it

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (e.target === document.documentElement && e.isTrusted) { menuAt(e)?.click(); return; }
      const a = (e.target as Element).closest('a');
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === shown.current) {
        // A link to the page that is open goes back to its start, or to a section of it. Next learns the
        // new address through pushState. A step that the browser makes by itself would be lost on "back".
        e.preventDefault();
        const turning = leaving.current, same = url.href === location.href;
        if (turning || !same) history[url.hash && !same ? 'pushState' : 'replaceState'](null, '', url); // this also makes Next drop a page that is still loading
        const go = () => { if (url.hash) jumpToHash(true); else scrollToY(0); };
        if (!turning) { go(); return; }
        leaving.current = below.current = false;
        enter({ transition: false, scrollTop: false }).then(() => requestAnimationFrame(go)); // after the page is measured in the same frame, which would stop the glide
        return;
      }
      e.preventDefault(); // next/link sees this and stands down
      if ('alone' in document.documentElement.dataset) { goAway(url.href); return; }
      // Someone who changes their mind while the next page loads gets the last one.
      leaving.current = true;
      popped.current = false; // also after "back", when that page has not arrived yet
      awaitPage(false);
      below.current = !!a.closest('.footer');
      leave(shown.current);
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
    // The browser kept this page in the middle of its change, and the visitor comes back to it.
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      leaving.current = false;
      finish();
    };
    document.addEventListener('click', onClick, true);
    addEventListener('popstate', onPop);
    addEventListener('pageshow', onShow);
    return () => {
      document.removeEventListener('click', onClick, true);
      removeEventListener('popstate', onPop);
      removeEventListener('pageshow', onShow);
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
