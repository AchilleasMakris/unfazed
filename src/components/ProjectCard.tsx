import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Project } from '@/content';

export function ProjectCard({ project: { slug, client, title, tags, year, cover, span, colour }, eager = false, replay = false }: { project: Project; eager?: boolean; replay?: boolean }) {
  return (
    <li className="card" style={{ '--span': span } as CSSProperties} data-appear data-y="60" data-for="1.1" data-replay={replay || undefined}>
      <Link className="card__link on-dark" href={`/work/${slug}`} data-corner={colour}>
        <Image className="card__cover" src={cover.src} alt={cover.alt} fill quality={85} loading={eager ? 'eager' : 'lazy'} sizes={`(max-width: 809px) 100vw, (max-width: 1440px) ${Math.round((span / 12) * 100)}vw, ${Math.round((span / 12) * 1416)}px`} />
        <span className="card__chips t-label"><span className="card__tags">{tags}</span>{year && <span className="card__year">{year}</span>}</span>
        <span className="card__text">
          <span className="t-label">{client}</span>
          <span className="t-h5">{title}</span>
        </span>
      </Link>
    </li>
  );
}

export function ProjectGrid({ projects, eager = 0, replay }: { projects: readonly Project[]; eager?: number; replay?: boolean }) {
  return <ul className="cards">{projects.map((p, i) => <ProjectCard key={p.slug} project={p} eager={i < eager} replay={replay} />)}</ul>;
}
