import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Project } from '@/content';
import type { Glass } from '@/content/types';
import { fillRows } from '@/content/rows';
import { CardFilm } from './CardFilm';
import { screenSources } from './Screen';
import { coverSizes } from './sizes';

type Options = { eager?: boolean; heading?: 'h2' | 'h3' };

/** On a phone the card is narrower than the photo. The laptop in the photo stays in the middle: a card shows about 54% of the width. */
const middleOf = (glass?: Glass) => glass && ({ '--middle': `${Math.round(Math.max(0, Math.min(1, ((glass[0] + glass[2] + glass[4] + glass[6]) / 400 - 0.27) / 0.46)) * 100)}%` }) as CSSProperties;

export function ProjectCard({ project, eager, heading: Heading = 'h3' }: { project: Project } & Options) {
  const { slug, client, title, tags, year, cover, screen, film, glass, span, colour, centred } = project;
  return (
    <li className="card" style={{ '--span': span } as CSSProperties} data-open={eager ? undefined : ''}>
      <Link className="card__link" href={`/work/${slug}`} data-corner={colour} data-site={screen && JSON.stringify(screenSources(project))}>
        <Image className="card__cover" style={middleOf(glass)} data-drift src={cover.src} alt={cover.alt} fill quality={85} loading={eager ? 'eager' : 'lazy'} sizes={coverSizes(cover, [620, 480, 440])} />
        {film && <CardFilm src={film} centred={centred} />}
        <span className="card__chips t-label"><span className="card__tags">{tags}</span>{year && <span className="card__year">{year}</span>}</span>
        <div className="card__text">
          <p className="t-label">{client}</p>
          <Heading className="t-h4">{title}</Heading>
        </div>
      </Link>
    </li>
  );
}

/** `eager` is how many covers load at once instead of when they come near. */
export function ProjectGrid({ projects, eager = 0, ...options }: { projects: readonly Project[]; eager?: number } & Omit<Options, 'eager'>) {
  const spans = fillRows(projects.map((p) => p.span));
  return <ul className="cards">{projects.map((p, i) => <ProjectCard key={p.slug} project={{ ...p, span: spans[i] }} eager={i < eager} {...options} />)}</ul>;
}
