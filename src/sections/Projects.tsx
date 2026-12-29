'use client';
// The projects, one large website after another. The one in the middle of the window is alive: on a
// computer its film plays, on a phone its page scrolls.
import { useRef, useState } from 'react';
import { getImageProps } from 'next/image';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Arrow } from '@/components/Button';
import { FilmButton } from '@/components/FilmButton';
import { screenSources } from '@/components/Screen';
import type { Picture, Project } from '@/content';
import { isCalm, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

const PHONE = '(max-width: 809.98px) and (min-height: 520.02px)'; // on its side it shows the website of a computer, and the film

function Site({ project: { screen, phone, cover }, eager }: { project: Project; eager: boolean }) {
  const sized = ({ src, alt, width, height }: Picture, sizes: string) => getImageProps({ src, alt, width, height, quality: 85, sizes, loading: eager ? 'eager' : 'lazy', fetchPriority: eager ? 'high' : undefined }).props;
  const tall = screen && phone && sized(phone, '95vw');
  return (
    <picture>
      {tall && <source media={PHONE} srcSet={tall.srcSet} sizes={tall.sizes} />}
      {/* eslint-disable-next-line jsx-a11y/alt-text -- the text comes from getImageProps */}
      <img {...sized(screen ?? cover, `${PHONE} 95vw, 66vw`)} />
    </picture>
  );
}

export function Projects({ projects }: { projects: readonly Project[] }) {
  const root = useRef<HTMLUListElement>(null);
  const [still, setStill] = useState(false); // someone has stopped the films
  const stopped = useRef(false);

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const stops = [...el.querySelectorAll<HTMLElement>('.stop')], phone = matchMedia(PHONE);

    if (isCalm()) { el.dataset.calm = ''; return () => { delete el.dataset.calm; }; } // no films, so nothing to stop

    const alive = stops.map((stop, i) => {
      const film = stop.querySelector('video'), site = stop.querySelector('picture')!, view = stop.querySelector<HTMLElement>('.stop__view')!;
      let wait = 0, on = false, first = i === 0 && scrollY < 2 && !phone.matches; // the one that is there on arrival waits for the title
      const play = async () => {
        if (!on || stopped.current) return;
        clearTimeout(wait);
        if (phone.matches || !film) {
          const rest = site.offsetHeight - view.offsetHeight;
          if (rest > 40) gsap.to(site, { y: -rest, duration: 4.5, delay: 1.2, ease: 'sine.inOut', repeat: 1, yoyo: true, repeatDelay: 1, overwrite: true }); // down the page, and back to its headline
          return;
        }
        film.currentTime = 0;
        await film.play().catch(() => {}); // a browser that saves power may refuse
        if (on && !film.paused) stop.classList.add('is-playing'); // only once there is something to see
      };
      const rest = () => {
        clearTimeout(wait);
        stop.classList.remove('is-playing');
        gsap.to(site, { y: 0, duration: 1, ease: 'soft', overwrite: true });
        wait = window.setTimeout(() => film?.pause(), 900); // once it is closed
      };
      const toggle = (now: boolean) => {
        on = now;
        clearTimeout(wait);
        if (on) wait = window.setTimeout(play, first ? 1400 : 350); // not for one that only passes by
        else rest();
        first = false;
      };
      ScrollTrigger.create({ trigger: view, start: i ? 'top 52%' : 'top 80%', end: 'bottom 48%', onToggle: (self) => toggle(self.isActive) });
      return { play, rest, end: () => { clearTimeout(wait); film?.pause(); stop.classList.remove('is-playing'); } };
    });
    const change = () => alive.forEach((a) => (stopped.current ? a.rest() : a.play()));
    el.addEventListener('films', change);
    return () => { el.removeEventListener('films', change); alive.forEach((a) => a.end()); };
  });

  const toggle = () => {
    stopped.current = !still;
    setStill(!still);
    root.current?.dispatchEvent(new Event('films'));
  };

  return (
    <ul ref={root} className={`stops${still ? ' is-still' : ''}`}>
      {projects.map((project, i) => {
        const { slug, client, title, tags, year, film, centred, screen } = project;
        return (
          <li key={slug} className="stop">
            <Link className="stop__link" href={`/work/${slug}`} data-site={screen && JSON.stringify(screenSources(project))}>
              <div className="stop__view" data-open={i ? '' : undefined} data-at="0.04">
                <Site project={project} eager={i === 0} />
                {film && <video className="stop__film" style={centred ? { objectPosition: '50% 0' } : undefined} src={film} preload="none" muted loop playsInline tabIndex={-1} aria-hidden="true" />}
              </div>
              <div className="stop__text">
                <p className="t-label c-muted">{client}</p>
                <h2 className="t-h3">{title}</h2>
                <p className="stop__tags t-label c-muted"><span>{tags}{year && `, ${year}`}</span><span className="btn__tile" aria-hidden="true"><Arrow /></span></p>
              </div>
            </Link>
            {film && <FilmButton playing={!still} onClick={toggle} label="the films" />}
          </li>
        );
      })}
    </ul>
  );
}
