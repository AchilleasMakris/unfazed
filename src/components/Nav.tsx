'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { site } from '@/content/site';
import { Button } from './Button';
import { Logo } from './Logo';

const links = [['Work', '/work'], ['Services', '/services'], ['Studio', '/studio'], ['Contact', '/contact']] as const;

export function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const current = (href: string) => (path === href ? 'page' : path.startsWith(`${href}/`) ? 'true' : undefined);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { close(); document.getElementById('menu-button')?.focus(); } };
    document.addEventListener('unfazed:navigate', close);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('unfazed:navigate', close); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <header className="nav on-dark">
      <nav className={`nav__bar${open ? ' is-open' : ''}`} aria-label="Main">
        <div className="nav__row">
          <div className="nav__side">
            <Link className="nav__logo" href="/" aria-label={`${site.name}, home`}><Logo /><span className="t-logo c-cream">{site.name}</span></Link>
          </div>
          <ul className="nav__links t-label">
            {links.slice(0, 3).map(([name, href]) => <li key={href}><Link className="nav__link" href={href} aria-current={current(href)}>{name}</Link></li>)}
          </ul>
          <div className="nav__side nav__side--end">
            <Button href="/contact">Start a project</Button>
            <button id="menu-button" type="button" className="nav__toggle" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close the menu' : 'Open the menu'} onClick={() => setOpen(!open)}><span /><span /></button>
          </div>
        </div>
        <div id="menu" className="nav__panel">
          <ul className="nav__list t-h5">
            {links.map(([name, href]) => <li key={href}><Link className="nav__link" href={href} aria-current={current(href)} onClick={() => { if (path === href) setOpen(false); }}>{name}</Link></li>)}
          </ul>
        </div>
      </nav>
    </header>
  );
}
