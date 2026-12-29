// The design of a website: its colours, its typefaces drawn large in ours, a film of the website, and
// pictures that are worth a closer look. They stand in one of three ways, so that two projects after
// each other do not look the same.
import type { CSSProperties } from 'react';
import Image, { getImageProps } from 'next/image';
import { Film } from '@/components/Film';
import { Title } from '@/components/Title';
import type { Project } from '@/content';
import { letters } from '@/content/letters';

const sizes = (arrange: Project['arrange'], i: number, count: number) => {
  if (arrange === 'row') return `(max-width: 809px) ${i === 0 && count % 2 ? 96 : 48}vw, ${Math.ceil(98 / count)}vw`;
  const alone = arrange === 'full' ? i === count - 1 && i % 2 === 0 : count !== 2 && (i === 0 || (i === count - 1 && i % 2 === 1)); // a row of its own, see case.css
  return alone ? '98vw' : '(max-width: 809px) 96vw, 49vw';
};

/** Two letters of a typeface on their lines, as in a type specimen. */
function Letters({ name, path, box: [left, , right] }: (typeof letters)[string][number]) {
  return (
    <figure className="look__letters">
      <figcaption className="t-label c-muted">{name}</figcaption>
      <svg viewBox={`${left} -760 ${right - left} 800`} preserveAspectRatio="xMinYMax meet" aria-hidden="true">
        <path className="look__lines" d="M-9000 0H9000M-9000 -714H9000" />
        <path d={path} />
      </svg>
    </figure>
  );
}

/** Three screens of the website on a phone, for a window that lies down: one that stands up has them in the tour.
 *  With more than three the first is left out, because it is mostly what the page opens with. */
function phonesOf({ parts, phone }: Project) {
  const all = parts.flatMap((part) => part.phone ?? []);
  if (all.length > 3) return all.slice(1, 4);
  return all.length === 3 || !phone ? all : [phone, ...all];
}

export function Look({ project }: { project: Project }) {
  const { slug, client, colours, typefaces, film, tour = film, screen, cover, gallery, arrange } = project;
  const phones = phonesOf(project);
  const type = letters[slug] ?? [];
  const wide = arrange === 'full' ? gallery[0] : undefined, others = wide ? gallery.slice(1) : gallery;
  if (!colours.length && !typefaces && !tour && !gallery.length) return null;
  return (
    <section className="look" aria-labelledby="look-title">
      <div className="look__head">
        <Title id="look-title" className="t-h2">{colours.length || typefaces ? 'Colour and type' : 'Up close'}</Title>
        <dl className="look__facts">
          {colours.length > 0 && <div><dt className="t-label c-muted">Colours</dt><dd><ul className="swatches t-label">{[...new Set(colours)].map((c) => <li key={c}><i style={{ background: c }} />{c.toUpperCase()}</li>)}</ul></dd></div>}
          {typefaces && <div><dt className="t-label c-muted">Typefaces</dt><dd className="t-body-l">{typefaces}</dd></div>}
        </dl>
      </div>
      {(type.length > 0 || tour) && (
        <div className="look__row">
          {type.length > 0 && <div className="look__type">{type.map((t) => <Letters key={t.name} {...t} />)}</div>}
          {tour && <Film src={tour} poster={getImageProps({ src: (screen ?? cover).src, alt: '', width: 540, height: 338, quality: 85 }).props.src} label={`${client} website in use`} />}
        </div>
      )}
      {phones.length > 1 && (
        <ul className="phones">
          {phones.map((p, i) => <li key={p.src} data-move={40 + i * 75}><Image src={p.src} alt={p.alt} width={p.width} height={p.height} quality={85} sizes="20vw" /></li>)}
        </ul>
      )}
      {wide && <div className="look__wide" data-open><Image src={wide.src} alt={wide.alt} fill quality={85} sizes="max(100vw, 178vh)" /></div>}
      {others.length > 0 && (
        <div className={`gallery${arrange ? ` gallery--${arrange}` : ''}`} style={{ '--count': others.length } as CSSProperties}>
          {others.map((g, i) => (
            <div key={g.src} className="gallery__image" data-open data-delay={arrange === 'row' ? i * 0.1 : undefined}>
              <Image src={g.src} alt={g.alt} fill quality={85} sizes={sizes(arrange, i, others.length)} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
