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

  // It moves out of the way while someone reads on, and comes back when they scroll up.
  usePage(() => {
    const el = root.current;
    if (!el) return;
    const hide = (on: boolean) => el.classList.toggle('is-away', on);
    let turned = scrollY, last = scrollY, direction = 0;
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll();
        if (self.direction !== direction) { direction = self.direction; turned = last; }
        last = y;
        if (y < TOP) hide(false);
        else if (Math.abs(y - turned) > SLACK) hide(direction > 0);
      },
    });
    return () => hide(false);
  });

  useEffect(() => {
    if (!open) return;
    const close = () => setOpenOn('');
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { close(); document.getElementById('menu-button')?.focus(); } };
    document.addEventListener('unfazed:navigate', close);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('unfazed:navigate', close); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <header ref={root} className="nav">
      <nav className={`nav__bar${open ? ' is-open' : ''}`} aria-label="Main">
        <div className="nav__row">
          <div className="nav__side">
            <Link className="nav__logo" href="/" aria-label={`${site.name}, home`} onClick={() => { if (path === '/') setOpenOn(''); }}><Logo /><span className="t-name">{site.name}</span></Link>
          </div>
          <ul className="nav__links t-label">
            {links.slice(0, 3).map(([name, href]) => <li key={href}><Link className="nav__link" href={href} aria-current={current(href)}>{name}</Link></li>)}
          </ul>
          <div className="nav__side nav__side--end">
            <Button href="/contact">Start a project</Button>
            <button id="menu-button" type="button" className="nav__toggle" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close the menu' : 'Open the menu'} onClick={() => setOpenOn(open ? '' : path)}><span /><span /></button>
          </div>
        </div>
        <div id="menu" className="nav__panel">
          <ul className="nav__list t-h3">
            {links.map(([name, href]) => <li key={href}><Link className="nav__link" href={href} aria-current={current(href)} onClick={() => { if (path === href) setOpenOn(''); }}>{name}</Link></li>)}
          </ul>
        </div>
      </nav>
    </header>
  );
}
