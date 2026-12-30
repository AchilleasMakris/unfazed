import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Project } from '@/content/types';
import { Arrow } from './Button';

/** How many of the twelve columns a card takes: seven and five, then five and seven. The last one of an odd number fills its row. */
const spanOf = (i: number, count: number) => (i === count - 1 && i % 2 === 0 ? 12 : [7, 5, 5, 7][i % 4]);

/** The projects as large pictures, two in a row. `first`: how many of them can be seen as the page opens. */
export function ProjectGrid({ projects, first = 0, as: Name = 'h3' }: { projects: readonly Project[]; first?: number; as?: 'h2' | 'h3' }) {
  return (
    <ul className="cards">
      {projects.map(({ slug, client, title, tags, year, cover }, i) => {
        const span = spanOf(i, projects.length);
        return (
          <li key={slug} className="card" style={{ '--span': span } as CSSProperties} data-settle="">
            <Link className="card__link" href={`/work/${slug}`}>
              <Image className="card__cover" src={cover.src} alt={cover.alt} fill quality={85} loading={i < first ? 'eager' : 'lazy'} sizes={`(max-width: 809px) 100vw, ${Math.max(Math.round((span / 12) * 100), 66)}vw`} />
              <p className="card__chips t-label"><span>{tags}</span>{year && <span className="card__year">{year}</span>}</p>
              <div className="card__text">
                <p className="t-label">{client}</p>
                <Name className="t-h5">{title}</Name>
              </div>
              <span className="card__tile" aria-hidden="true"><Arrow /></span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
