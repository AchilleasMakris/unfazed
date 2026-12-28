'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { onScroll, prefersReducedMotion, startScroll, stopScroll, ease } from '@/engine';
import { href, site, type Dict } from '@/content';
import { Logo } from './Logo';
import { BendArrow } from './Button';

export function Header({ dict }: { dict: Pick<Dict, 'lang' | 'nav' | 'cta'> }) {
  const { lang, nav } = dict;
  const pathname = usePathname();
  const bare = pathname.replace(/^\/el(?=\/|$)/, '') || '/';
  const other = href(lang === 'en' ? 'el' : 'en', bare);
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  const items = [
    { path: '/work', label: nav.work },
    { path: '/services', label: nav.services },
    { path: '/studio', label: nav.studio },
    { path: '/contact', label: nav.contact },
  ];
  const isCurrent = (path: string) => bare === path || bare.startsWith(`${path}/`);

  // Steps aside while reading down, comes back on the way up, and takes the colour of what is under it.
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    let last = 0;
    const update = (y: number) => {
      const down = y > last && y > innerHeight * 0.4;
      if (Math.abs(y - last) > 4) { el.classList.toggle('is-away', down && !el.contains(document.activeElement)); last = y; }
      el.classList.toggle('is-over', y > 40);
      const sections = document.querySelectorAll<HTMLElement>('#main [data-theme], footer[data-theme]');
      let theme = 'night';
      sections.forEach((s) => { const r = s.getBoundingClientRect(); if (r.top <= 36 && r.bottom > 36) theme = s.dataset.theme!; });
      if (el.dataset.theme !== theme) el.dataset.theme = theme;
    };
    const off = onScroll(({ y }) => update(y));
    const id = setTimeout(() => { el.classList.remove('is-away'); last = 0; update(scrollY); }, 60);
    return () => { off(); clearTimeout(id); };
  }, [pathname]);

  useEffect(() => {
    const close = () => setOpen(false);
    document.addEventListener('unfazed:navigate', close);
    return () => document.removeEventListener('unfazed:navigate', close);
  }, []);

  useEffect(() => {
    const el = menu.current;
    if (!el) return;
    const main = document.getElementById('main');
    const still = prefersReducedMotion();
    if (open) {
      stopScroll();
      main?.setAttribute('inert', '');
      el.hidden = false;
      const tl = gsap.timeline();
      if (!still) {
        tl.fromTo(el, { '--k': 0 }, { '--k': 1, duration: 0.8, ease: ease.bend })
          .fromTo(el.querySelectorAll('[data-item]'), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06, ease: ease.out }, 0.25);
      } else gsap.set(el, { '--k': 1 });
      el.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); } };
      document.addEventListener('keydown', onKey);
      return () => { document.removeEventListener('keydown', onKey); tl.kill(); };
    }
    if (el.hidden) return;
    main?.removeAttribute('inert');
    startScroll();
    const t = gsap.to(el, { '--k': 0, duration: still ? 0 : 0.6, ease: ease.bend, onComplete: () => { el.hidden = true; } });
    return () => { t.kill(); el.hidden = true; };
  }, [open]);

  return (
    <header ref={bar} className={`header ${open ? 'is-open' : ''}`} data-theme="night">
      <div className="header__row wrap">
        <Link href={href(lang)} className="header__logo" aria-label={nav.home}><Logo /></Link>
        <nav className="header__nav" aria-label={nav.label}>
          <ul>
            {items.map((i) => (
              <li key={i.path}><Link href={href(lang, i.path)} className="navlink" aria-current={isCurrent(i.path) ? 'page' : undefined}>{i.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="header__end">
          <a href={other} className="navlink header__lang" lang={lang === 'en' ? 'el' : 'en'} hrefLang={lang === 'en' ? 'el' : 'en'} aria-label={nav.otherLangLabel} data-no-transition>{nav.otherLang}</a>
          <Link href={href(lang, '/contact')} className="btn btn--solid header__cta"><span>{nav.cta}</span><BendArrow /></Link>
          <button ref={toggle} type="button" className="header__toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
            {open ? nav.close : nav.menu}
          </button>
        </div>
      </div>
      <div ref={menu} id="menu" className="menu" data-theme="night" data-lenis-prevent hidden>
        <nav aria-label={nav.menu}>
          <ul>
            {items.map((i) => (
              <li key={i.path}><Link href={href(lang, i.path)} className="menu__link display" aria-current={isCurrent(i.path) ? 'page' : undefined}><span data-item>{i.label}</span></Link></li>
            ))}
          </ul>
        </nav>
        <div className="menu__foot">
          <a className="link" href={`mailto:${site.email}`}>{site.email}</a>
          <span className="muted small">{dict.cta.availability}</span>
          <a href={other} className="link" lang={lang === 'en' ? 'el' : 'en'} hrefLang={lang === 'en' ? 'el' : 'en'} data-no-transition>{nav.otherLang}</a>
        </div>
      </div>
    </header>
  );
}
