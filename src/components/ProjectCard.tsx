'use client';
import { useRef } from 'react';
import Link from 'next/link';
import type { Project } from '@/content/types';
import { canHover, isCalm, prefersReducedMotion } from '@/engine';
import { Arrow } from './Button';
import { ProjectPicture } from './ProjectPicture';

/**
 * A project: its website, and its name below. `row`: the name and a summary stand beside it. Under a
 * mouse the website plays its film, and it stops when the mouse leaves.
 */
export function ProjectCard({ project, as: Name = 'h3', row = false, first = false, sizes, delay }: { project: Project; as?: 'h2' | 'h3'; row?: boolean; first?: boolean; sizes: string; delay?: number }) {
  const { slug, client, title, tags, year, summary, film } = project;
  const video = useRef<HTMLVideoElement>(null);
  const over = useRef(false);

  const enter = async (e: React.PointerEvent) => {
    const el = video.current;
    if (!el || e.pointerType !== 'mouse' || !canHover() || prefersReducedMotion() || isCalm()) return;
    over.current = true;
    el.currentTime = 0;
    await el.play().catch(() => {}); // a browser that saves power may refuse
    if (over.current && !el.paused) el.classList.add('is-on'); // only once there is something to see
  };
  const leave = () => {
    over.current = false;
    video.current?.classList.remove('is-on');
    video.current?.pause();
  };

  return (
    <Link className={`card${row ? ' card--row' : ''}`} href={`/work/${slug}`} onPointerEnter={enter} onPointerLeave={leave}>
      <div className="card__view" data-show={first ? undefined : ''} data-delay={delay}>
        <ProjectPicture project={project} sizes={sizes} first={first} />
        {film && <video ref={video} src={film} preload="none" muted loop playsInline tabIndex={-1} aria-hidden="true" />}
      </div>
      <div className="card__text">
        <Name className="card__name t-h4">{client}</Name>
        <p className="card__title t-body-l">{title}</p>
        {row && <p className="card__summary t-body c-muted">{summary}</p>}
        <p className="card__tags t-label c-muted">{tags}{year && `, ${year}`}</p>
        <span className="card__arrow btn__tile" aria-hidden="true"><Arrow /></span>
      </div>
    </Link>
  );
}
