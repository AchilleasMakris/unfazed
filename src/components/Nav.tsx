'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Picture } from '@/content/types';
import { services } from '@/content/services';
import { site } from '@/content/site';
import { closeGrid, focusRing, openGrid, scrollToY } from '@/engine';
import { placeOf, usePage } from '@/engine/next';
import { Arrow, Button } from './Button';
import { hang } from './hang';
import { Logo } from './Logo';

const links = [['Home', '/'], ['Work', '/work'], ['Services', '/services'], ['Studio', '/studio'], ['Contact', '/contact']] as const;
const TOP = 120; // the menu always shows this close to the top of the page
const SLACK = 12; // pixels in one direction before the menu reacts, so a small wobble does nothing

/** What the menu shows of a project. */
export type MenuProject = { slug: string; client: string; ground?: string; logo?: Picture; pictorial?: boolean };

const timeIn = () => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Athens' }).format(new Date());

export function Nav({ work }: { work: readonly MenuProject[] }) {
  const path = usePathname();
  const router = useRouter();
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [going, setGoing] = useState(''); // the link that was chosen: it stays until its page is there, and the others go
  const [time, setTime] = useState('');
  const [at, setAt] = useState(path);
  if (at !== path) { setAt(path); setOpen(false); setGoing(''); } // before the next page is drawn, so it never comes with an open menu
  const current = (href: string) => (path === href ? 'page' : href !== '/' && path.startsWith(`${href}/`) ? 'true' : undefined);

  // It moves out of the way while someone reads on, and comes back when they scroll up. It stays for
  // someone who moves through it with the keyboard, and while it is open.
  // Only a visitor who scrolls moves it, not a page that is measured again or an answer that opens.
  usePage(() => {
    const el = root.current;
    if (!el) return;
    const hide = (on: boolean) => { el.classList.toggle('is-away', on && !el.classList.contains('is-open') && !el.querySelector(focusRing())); };
    const show = () => hide(false);
    let turned = scrollY, last = scrollY, direction = 0, height = 0, measuring = false;
    const from = (y: number) => { turned = last = y; };
    const measure = () => { measuring = true; }; // GSAP scrolls to 0 and back while it measures
    const measured = () => { measuring = false; from(scrollY); };
    ScrollTrigger.addEventListener('refreshInit', measure);
    ScrollTrigger.addEventListener('refresh', measured);
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (measuring) return;
        const y = self.scroll(), tall = document.documentElement.scrollHeight;
        if (tall !== height) { height = tall; from(y); } // the page grew or shrank around the visitor
        if (self.direction !== direction) { direction = self.direction; turned = last; }
        last = y;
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

  // Next loads a page ahead when a link to it can be seen. Those of the menu cannot, so their
  // pages are asked for here, once the first page is complete.
  useEffect(() => {
    if ('alone' in document.documentElement.dataset) return;
    const ahead = () => links.forEach(([, href]) => router.prefetch(href));
    if (document.readyState === 'complete') { ahead(); return; }
    addEventListener('load', ahead, { once: true });
    return () => removeEventListener('load', ahead);
  }, [router]);

  useEffect(() => {
    if (!open) return;
    const y = scrollY, here = location.pathname, close = () => setOpen(false);
    const tick = setInterval(() => setTime(timeIn()), 5000);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { close(); document.getElementById('menu-button')?.focus(); } };
    // The keyboard has moved on to the page.
    const onFocus = (e: FocusEvent) => { const el = e.target as Element; if (!root.current?.contains(el) && el.matches(focusRing())) close(); };
    // "Back", also when it only cancels a change, or when the browser had kept this page with its menu open.
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) close(); };
    document.documentElement.classList.add('is-menu');
    document.addEventListener('focusin', onFocus);
    document.addEventListener('keydown', onKey);
    addEventListener('popstate', close);
    addEventListener('pageshow', onShow);
    return () => {
      clearInterval(tick);
      document.documentElement.classList.remove('is-menu');
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('keydown', onKey);
      removeEventListener('popstate', close);
      removeEventListener('pageshow', onShow);
      if (here === location.pathname && Math.abs(scrollY - y) > 1) scrollToY(y, true); // some browsers scroll the page under the menu
      openGrid();
    };
  }, [open]);

  /** A link to the page that is open only closes the menu. */
  const choose = (e: React.MouseEvent) => {
    const to = (e.target as Element).closest('a');
    if (!to || !open) return;
    if (to.pathname === path && to.origin === location.origin) setOpen(false);
    else if (e.defaultPrevented) setGoing(to.pathname + to.hash); // a page change: the engine has taken the click. Not an email address, not a new tab
  };

  return (
    <header ref={root} className={`nav${open ? ' is-open' : ''}${going ? ' is-leaving' : ''}${path === '/contact' ? ' is-contact' : ''}`} onClick={choose}>
      <nav aria-label="Main">
        <div className="nav__row">
          <Link className="nav__logo" href="/" aria-label={`${site.name}, home`}><span className="nav__symbol"><Logo /></span><span className="nav__name">{site.name}</span></Link>
          <ul className="nav__plain">{links.slice(1).map(([name, href]) => <li key={href}><Link className="nav__link" href={href}>{name}</Link></li>)}</ul>
          <div className="nav__end">
            <button id="menu-button" type="button" className="nav__link nav__toggle" aria-expanded={open} aria-controls="menu" onClick={(e) => {
              if (!open) { setGoing(''); setTime(timeIn()); closeGrid(placeOf(e, e.currentTarget)); }
              setOpen(!open);
            }}><span className="nav__word"><span>Menu</span><span aria-hidden="true">Close</span></span><span className="nav__cross" aria-hidden="true" /></button>
            <Button href="/contact">Start a project</Button>
          </div>
        </div>
        <div id="menu" className="menu">
          <ul className="menu__list">
            {links.map(([name, href]) => (
              <li key={href}>
                <Link className={`menu__link${going === href ? ' is-going' : ''}`} href={href} aria-current={current(href)}><span className="menu__word" style={hang(name)}><span>{name}</span></span><Arrow /></Link>
                {href === '/services' && <ul className="menu__services">{services.slice(0, 4).map(({ id, name: service }) => <li key={id}><Link className={`menu__service${going === `/services#${id}` ? ' is-going' : ''}`} href={`/services#${id}`}><span>{service}</span></Link></li>)}</ul>}
              </li>
            ))}
          </ul>
          <ul className="menu__work" aria-label="Projects">
            {work.slice(0, 5).map(({ slug, client, ground, logo, pictorial }) => (
              <li key={slug}>
                <Link className={`menu__project${going === `/work/${slug}` ? ' is-going' : ''}`} href={`/work/${slug}`} aria-label={client} style={{ '--brand': ground } as React.CSSProperties}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- small drawings, there is nothing to make smaller */}
                  {logo ? <img className={pictorial ? 'is-pictorial' : undefined} src={logo.src} alt="" width={logo.width} height={logo.height} loading="lazy" decoding="async" /> : <span>{client}</span>}
                </Link>
              </li>
            ))}
            <li className="menu__all"><Link className="menu__project" href="/work"><span>All work</span><Arrow /></Link></li>
          </ul>
          <div className="menu__facts">
            <p><span>{site.place}</span><span className="c-muted"><time suppressHydrationWarning>{time}</time> local time</span></p>
            <p><a className="text-link" href={`mailto:${site.email}`}>{site.email}</a></p>
          </div>
        </div>
      </nav>
    </header>
  );
}
