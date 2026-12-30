'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Arrow } from '@/components/Button';
import { Road } from '@/components/Road';
import { sitesRoad } from '@/content/roads';
import type { Project } from '@/content/types';
import { focusRing, scrollToY } from '@/engine';
import { cellSize } from '@/engine/cells';

let last: number | undefined; // someone who comes back from a project finds its website open
const remember = (i: number) => { last = i; };

const NUMBERS = ['', 'Ένα', 'Δύο', 'Τρία', 'Τέσσερα', 'Πέντε'];

/**
 * The proof of the headline: the websites side by side, and none like another. One is open and the others wait as strips.
 * A mouse or the keyboard opens the one it comes to. A finger opens it with the first tap and goes to the project with the next.
 * Until the row scrolls into view all are equally wide (grid.css), and then the one in the middle opens.
 */
export function Sites({ projects }: { projects: readonly Pick<Project, 'slug' | 'client' | 'tags' | 'cover' | 'screen' | 'phone'>[] }) {
  const [open, setOpen] = useState(last !== undefined && last < projects.length ? last : Math.floor(projects.length / 2));
  const row = useRef<HTMLUListElement>(null);
  useEffect(() => { remember(open); }, [open]);
  /** The one above closes and pulls everything up. So the page goes along, and the website that was tapped stays in the window. */
  const tap = (i: number) => {
    const list = row.current!, u = cellSize(), top = list.getBoundingClientRect().top + i * u;
    setOpen(i);
    if (list.clientWidth === list.firstElementChild!.clientWidth && top < u) scrollToY(scrollY + top - u);
  };
  const finger = useRef(false); // a click in Safari does not say what it came from
  const number = NUMBERS[projects.length];
  return (
    <section id="work" className="g sites" aria-labelledby="work-title">
      <Road lays={sitesRoad} />
      <div className="sites__head">
        <h2 id="work-title" className="sites__title x-l" lang="el" data-lines=""><span>{number} brands.</span> <span>{number} sites.</span> <span className="c-blue">Κανένα ίδιο.</span></h2>
      </div>
      <ul ref={row} className="sites__row" data-settle="">
        {projects.map(({ slug, client, tags, cover, screen, phone }, i) => (
          <li key={slug} className={`site${i === open ? ' is-open' : ''}`}>
            <Link
              href={`/work/${slug}`} className="site__link"
              onPointerMove={(e) => { if (e.pointerType === 'mouse' && i !== open) setOpen(i); }}
              onFocus={(e) => { if (e.currentTarget.matches(focusRing())) setOpen(i); }}
              onPointerDown={(e) => { finger.current = e.pointerType === 'touch'; }}
              onClickCapture={(e) => { if (i !== open && finger.current) { e.preventDefault(); e.stopPropagation(); tap(i); } }}
            >
              <span className="site__in">
              <span className="site__view site__view--wide"><Image src={(screen ?? cover).src} alt="" fill quality={85} sizes="(max-width: 1199px) 98vw, 66vw" /></span>
              <span className="site__view site__view--tall"><Image src={(phone ?? screen ?? cover).src} alt="" fill quality={85} sizes="(max-width: 599px) 96vw, 26rem" /></span>
              </span>
              <span className="site__name x-s" aria-hidden="true">{client}</span>
              <span className="site__tags"><span className="x-s">{client}</span> <span className="t-label">{tags}</span></span>
              <span className="card__tile" aria-hidden="true"><Arrow /></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
