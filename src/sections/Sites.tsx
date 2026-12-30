'use client';
import { useRef, type PointerEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Arrow } from '@/components/Button';
import { hang } from '@/components/hang';
import type { Project } from '@/content/types';
import { focusRing, isCalm, prefersReducedMotion, scrollToY } from '@/engine';
import { cellSize } from '@/engine/cells';
import { usePage } from '@/engine/next';

const NUMBERS = ['', 'Ένα', 'Δύο', 'Τρία', 'Τέσσερα', 'Πέντε'];
const CURVE = 0.6; // of the shorter side of a sheet, as in a page change (engine/turn.ts)
const SMALL = 0.25; // where two sheets are in the window at once, so the corner leaves the headline of the next one alone
const SHADE = 0.25; // how dark a sheet is once the next one covers it

const REST = 450; // milliseconds a mouse is over a website that stands still, before its film is asked for

const sticks = (sheet: Element) => getComputedStyle(sheet).position.endsWith('sticky');

/**
 * The proof of the headline: the websites follow each other as sheets of whole cells, each bright and in its own colours. A sheet stays
 * at the upper edge by `position: sticky`, and the next one comes up over it behind the round corner of a page change, which flattens
 * as it arrives. The browser does all of the scrolling, the script only draws the corner and the shade.
 * Under a mouse the website that has arrived plays once: its film begins with the very picture that is there already.
 */
export function Sites({ projects }: { projects: readonly Pick<Project, 'slug' | 'client' | 'title' | 'tags' | 'cover' | 'screen' | 'phone' | 'film'>[] }) {
  const list = useRef<HTMLUListElement>(null);

  const wait = useRef(0);
  const stop = (sheet: Element) => {
    clearTimeout(wait.current);
    const film = sheet.querySelector('video');
    if (!film || !film.classList.contains('is-on')) return film?.pause();
    film.classList.remove('is-on'); // the picture comes back, and then the film goes to its beginning
    setTimeout(() => { if (!film.classList.contains('is-on')) { film.pause(); film.currentTime = 0; } }, 400);
  };
  const enter = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || isCalm() || prefersReducedMotion() || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const sheet = e.currentTarget;
    clearTimeout(wait.current);
    let last = NaN;
    const look = () => {
      const { top } = sheet.getBoundingClientRect(), here = Math.abs(top - last) < 1 && top < innerHeight * 0.2;
      last = top;
      if (here) sheet.querySelector('video')?.play().catch(() => {}); // a browser that saves power may refuse
      else wait.current = window.setTimeout(look, REST);
    };
    look();
  };

  usePage(() => {
    const ul = list.current;
    if (!ul) return;
    const sheets = [...ul.children] as HTMLElement[];
    const shades = sheets.map((sheet) => sheet.querySelector<HTMLElement>('.sheet__shade')!);
    let height = 1, rest = 0, corner = 0, u = 1, stacked = false;
    const measure = () => {
      stacked = sticks(sheets[0]);
      rest = parseFloat(getComputedStyle(sheets[0]).top) || 0;
      height = sheets[0].offsetHeight;
      u = cellSize();
      corner = Math.min(ul.clientWidth, height) * (height < innerHeight * 0.6 ? SMALL : CURVE);
    };
    const draw = () => {
      const calm = !stacked || isCalm();
      const way = sheets.map((sheet) => gsap.utils.clamp(0, 1, (sheet.getBoundingClientRect().top - rest) / height)); // what is left of it
      sheets.forEach((sheet, i) => {
        const left = calm ? 0 : way[i], over = calm || i === sheets.length - 1 ? 0 : 1 - way[i + 1];
        sheet.style.clipPath = left ? `inset(0px 0px 0px 0px round ${(left * left * corner).toFixed(1)}px 0px 0px 0px)` : '';
        shades[i].style.opacity = over ? (over * SHADE).toFixed(3) : '';
        sheet.style.setProperty('--said', (1 - Math.min(1, (over * height) / u)).toFixed(3)); // its name goes before the next one comes over it
      });
    };
    ScrollTrigger.create({ trigger: ul, start: 'top bottom', end: 'bottom top', onUpdate: draw, onToggle: draw, onRefresh: () => { measure(); draw(); } });
    measure();
    draw();
    return () => sheets.forEach(stop);
  });

  /** Where a sheet stands before it sticks. For the browser a covered one is in the window already. */
  const goTo = (i: number) => {
    const ul = list.current!, sheet = ul.children[i] as HTMLElement, first = ul.children[0] as HTMLElement;
    const gap = ul.children[1] ? parseFloat(getComputedStyle(ul.children[1]).marginTop) : 0;
    if (!sticks(sheet)) return false;
    scrollToY(ul.getBoundingClientRect().top + scrollY + i * (first.offsetHeight + gap) - (parseFloat(getComputedStyle(sheet).top) || 0));
    return true;
  };

  const number = NUMBERS[projects.length];
  return (
    <section id="work" className="g sites" aria-labelledby="work-title">
      <div className="sites__head">
        <div className="tile tile--fit">
          <h2 id="work-title" className="sites__title x-l" lang="el" data-lines=""><span>{number} brands.</span> <span>{number} sites.</span> <span className="c-blue">Κανένα ίδιο.</span></h2>
        </div>
        <ul className="sites__index">
          {projects.map(({ slug, client }, i) => (
            <li key={slug}><a className="x-s" href={`#site-${slug}`} onClick={(e) => { if (goTo(i)) e.preventDefault(); }}>{client}<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M7 1.5v11M2.5 8L7 12.5 11.5 8" /></svg></a></li>
          ))}
        </ul>
      </div>
      <ul ref={list} className="sites__list">
        {projects.map(({ slug, client, title, tags, cover, screen, phone, film }, i) => {
          const wide = screen ?? cover;
          const whole = wide.width / wide.height > 1.5; // one screen, whose headline may stand low: in a low window it keeps its lower edge. A longer page begins at its top
          return (
            <li key={slug} id={`site-${slug}`} className="sheet" onPointerEnter={enter} onPointerLeave={(e) => stop(e.currentTarget)} onFocus={(e) => { if (e.target.matches(focusRing())) goTo(i); }}>
              <Link href={`/work/${slug}`} className="sheet__link">
                <div className={`sheet__view${whole ? ' sheet__view--whole' : ''}`}><div className="sheet__site">
                  <Image className="sheet__wide" src={wide.src} alt="" fill quality={85} sizes="(max-width: 599px) 1px, 90vw" />
                  {film && <video className="sheet__film" src={film} preload="none" muted playsInline aria-hidden="true" tabIndex={-1} onPlaying={(e) => e.currentTarget.classList.add('is-on')} onEnded={(e) => stop(e.currentTarget.closest('.sheet')!)} />}
                  <Image className="sheet__tall" src={(phone ?? wide).src} alt="" fill quality={85} sizes="(max-width: 599px) 100vw, 1px" />
                </div></div>
                <div className="sheet__bar">
                  <h3 className="sheet__name x-l" style={hang(client)}>{client}</h3>
                  <p className="sheet__title x-s">{title}</p>
                  <p className="sheet__tags t-label">{tags}</p>
                  <span className="sheet__arrow" aria-hidden="true"><Arrow /></span>
                </div>
              </Link>
              <div className="sheet__shade" aria-hidden="true" />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
