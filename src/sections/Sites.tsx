'use client';
import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Arrow } from '@/components/Button';
import { Road } from '@/components/Road';
import { sitesRoad } from '@/content/roads';
import type { Project } from '@/content/types';
import { focusRing } from '@/engine';

const NUMBERS = ['', 'Ένα', 'Δύο', 'Τρία', 'Τέσσερα', 'Πέντε'];

/**
 * The proof of the headline: the websites side by side, and none like another. One is open and the others wait as strips.
 * A mouse or the keyboard opens the one it comes to. A finger opens it with the first tap and goes to the project with the next.
 * Until the row scrolls into view all are equally wide (home.css), and then the one in the middle opens.
 */
export function Sites({ projects }: { projects: readonly Pick<Project, 'slug' | 'client' | 'tags' | 'cover' | 'screen' | 'phone'>[] }) {
  const [open, setOpen] = useState(Math.floor(projects.length / 2));
  const finger = useRef(false); // a click in Safari does not say what it came from
  const number = NUMBERS[projects.length];
  return (
    <section id="work" className="g sites" aria-labelledby="work-title">
      <Road lays={sitesRoad} />
      <div className="sites__head">
        <h2 id="work-title" className="sites__title x-xl" lang="el" data-lines=""><span>{number} brands.</span> <span>{number} sites.</span> <span className="c-blue">Κανένα ίδιο.</span></h2>
      </div>
      <ul className="sites__row" data-settle="">
        {projects.map(({ slug, client, tags, cover, screen, phone }, i) => (
          <li key={slug} className={`site${i === open ? ' is-open' : ''}`}>
            <Link
              href={`/work/${slug}`} className="site__link" aria-label={`${client}, ${tags}`}
              onPointerMove={(e) => { if (e.pointerType === 'mouse' && i !== open) setOpen(i); }}
              onFocus={(e) => { if (e.currentTarget.matches(focusRing())) setOpen(i); }}
              onPointerDown={(e) => { finger.current = e.pointerType === 'touch'; }}
              onClickCapture={(e) => { if (i !== open && finger.current) { e.preventDefault(); e.stopPropagation(); setOpen(i); } }}
            >
              <span className="site__in">
              <span className="site__view site__view--wide"><Image src={(screen ?? cover).src} alt="" fill quality={85} sizes="(max-width: 1199px) 98vw, 66vw" /></span>
              <span className="site__view site__view--tall"><Image src={(phone ?? screen ?? cover).src} alt="" fill quality={85} sizes="(max-width: 599px) 96vw, 26rem" /></span>
              </span>
              <span className="site__name x-s">{client}</span>
              <span className="site__tags t-label">{tags}</span>
              <span className="card__tile" aria-hidden="true"><Arrow /></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
