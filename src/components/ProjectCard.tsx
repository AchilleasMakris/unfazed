import Image from 'next/image';
import Link from 'next/link';
import { laptopOf } from '@/content/laptops';
import type { Project } from '@/content/types';
import { Arrow } from './Button';
import { HoverFilm } from './HoverFilm';

/** Two in a row, one of them two cells wider, and the other way round in the next row. The last one of an odd number fills its row. */
const widthOf = (i: number, count: number) => (i === count - 1 && i % 2 === 0 ? 'full' : [1, 0, 0, 1][i % 4] ? 'more' : 'less');

/** The projects: a picture of whole cells, whose laptop wakes up under a mouse, and one row of cells with its name. `first`: how many of them can be seen as the page opens. */
export function ProjectGrid({ projects, first = 0, as: Name = 'h3' }: { projects: readonly Project[]; first?: number; as?: 'h2' | 'h3' }) {
  return (
    <ul className="cards">
      {projects.map(({ slug, client, title, tags, cover }, i) => {
        const laptop = laptopOf(slug, cover);
        return (
        <li key={slug} className={`card card--${widthOf(i, projects.length)}`} data-settle="">
          <Link className="card__link" href={`/work/${slug}`}>
            <span className="card__view turned"><Image className="card__cover" src={cover.src} alt={cover.alt} fill quality={85} loading={i < first ? 'eager' : 'lazy'} sizes="(max-width: 599px) 100vw, 66vw" />{laptop && <HoverFilm className="card__film" src={laptop.film} of=".card__link" laptop={laptop} />}<span className="card__tile" aria-hidden="true"><Arrow /></span></span>
            <span className="card__text"><span className="card__names"><Name className="x-s">{client}</Name><span className="card__title x-xs c-muted">{title}</span></span><span className="t-label c-muted">{tags}</span></span>
          </Link>
        </li>
        );
      })}
    </ul>
  );
}
