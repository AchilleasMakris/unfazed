'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { site } from '@/content/site';
import { usePage } from '@/engine/next';
import { Button } from './Button';
import { Logo } from './Logo';

const links = [['Work', '/work'], ['Services', '/services'], ['Studio', '/studio'], ['Contact', '/contact']] as const;
const TOP = 120; // the menu always shows this close to the top of the page
const SLACK = 12; // pixels in one direction before the menu reacts, so a small wobble does nothing

export function Nav() {
  const path = usePathname();
  const root = useRef<HTMLElement>(null);
  const [openOn, setOpenOn] = useState(''); // the page the menu was opened on, so it never stays open on the next
  const open = openOn === path;
  const current = (href: string) => (path === href ? 'page' : path.startsWith(`${href}/`) ? 'true' : undefined);

  // It moves out of the way while someone reads on, and comes back when they scroll up. It stays for
  // someone who moves through it with the keyboard. At the top of a page it has no ground of its own.
  // Only a visitor who scrolls moves it, not a page that is measured again or an answer that opens.
  usePage(() => {
    const el = root.current;
    if (!el) return;
    const hide = (on: boolean) => {
      const away = on && !el.querySelector(':focus-visible');
      el.classList.toggle('is-away', away);
      if (away) setOpenOn('');
    };
    const show = () => hide(false);
    const rest = (y: number) => el.classList.toggle('is-top', y < 8);
    let turned = scrollY, last = scrollY, direction = 0, height = 0, measuring = false;
    const from = (y: number) => { turned = last = y; };
    const measure = () => { measuring = true; }; // GSAP scrolls to 0 and back while it measures
    const measured = () => { measuring = false; from(scrollY); };
    ScrollTrigger.addEventListener('refreshInit', measure);
    ScrollTrigger.addEventListener('refresh', measured);
    rest(scrollY);
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (measuring) return;
        const y = self.scroll(), tall = document.documentElement.scrollHeight;
        if (tall !== height) { height = tall; from(y); } // the page grew or shrank around the visitor
        if (self.direction !== direction) { direction = self.direction; turned = last; }
        last = y;
        rest(y);
        if (y < TOP) show();
        else if (Math.abs(y - turned) > SLACK) hide(direction > 0);
      },
    });
    el.addEventListener('focusin', show);
    return () => {
      show();
      el.removeEventListener('focusin', show);
      ScrollTrigger.removeEventListener('refreshInit', measure);
      ScrollTrigger.removeEventListener('refresh', measured);
    };
  });

  useEffect(() => {
    if (!open) return;
    const close = () => setOpenOn('');
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { close(); document.getElementById('menu-button')?.focus(); } };
    // The first tap outside only closes the menu. On window, because it has to come before the page transition.
    const onTap = (e: MouseEvent) => {
      if (root.current?.contains(e.target as Node)) return;
      e.preventDefault();
      e.stopPropagation();
      close();
    };
    // The keyboard has moved on to the page, or the window is wide enough for the other menu.
    const onFocus = (e: FocusEvent) => { const el = e.target as Element; if (!root.current?.contains(el) && el.matches(':focus-visible')) close(); };
    const wide = matchMedia('(min-width: 810px)');
    document.addEventListener('focusin', onFocus);
    wide.addEventListener('change', close);
    document.addEventListener('unfazed:navigate', close);
    document.addEventListener('keydown', onKey);
    addEventListener('click', onTap, true);
    return () => {
      document.removeEventListener('focusin', onFocus);
      wide.removeEventListener('change', close);
      document.removeEventListener('unfazed:navigate', close);
      document.removeEventListener('keydown', onKey);
      removeEventListener('click', onTap, true);
    };
  }, [open]);

  return (
    <header ref={root} className="nav is-top">
      <nav className={`nav__bar${open ? ' is-open' : ''}${path === '/contact' ? ' is-contact' : ''}`} aria-label="Main">
        <div className="nav__row">
          <Link className="nav__logo" href="/" aria-label={`${site.name}, home`} onClick={() => { if (path === '/') setOpenOn(''); }}><Logo /><span className="t-name">{site.name}</span></Link>
          <ul className="nav__links t-label">
            {links.slice(0, 3).map(([name, href]) => <li key={href}><Link className="nav__link" href={href} aria-current={current(href)}>{name}</Link></li>)}
          </ul>
          <div className="nav__end">
            {/* on a phone not where the form is already open, see components.css */}
            <Button href="/contact">Start a project</Button>
            <button id="menu-button" type="button" className="nav__toggle" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close the menu' : 'Open the menu'} onClick={() => setOpenOn(open ? '' : path)}><span /><span /></button>
          </div>
        </div>
        <div id="menu" className="nav__panel">
          {/* a link to the page that is open only closes the menu */}
          <ul className="nav__list t-h3" onClick={(e) => { if ((e.target as Element).closest('a')?.pathname === path) setOpenOn(''); }}>
            {links.map(([name, href]) => <li key={href}><Link className="nav__link" href={href} aria-current={current(href)}>{name}</Link></li>)}
            <li className="nav__last"><a className="nav__mail text-link t-body-l" href={`mailto:${site.email}`}>{site.email}</a><Button href="/contact">Start a project</Button></li>
          </ul>
        </div>
      </nav>
    </header>
  );
}
