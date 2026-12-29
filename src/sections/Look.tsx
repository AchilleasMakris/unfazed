// The design of a website: its colours, its typefaces drawn large in ours, the website on a phone, and
// pictures that are worth a closer look. They stand in one of three ways. A longer film stands here too.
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

/** Screens of the website on a phone. On a phone they are in the tour already. With more than three the
 *  first is left out, because it is mostly what the page opens with, and of a small website two say enough. */
function phonesOf({ parts, phone }: Project) {
  const all = parts.flatMap((part) => part.phone ?? []);
  if (all.length > 2) return all.length > 3 ? all.slice(1, 4) : all.slice(0, 2);
  return phone ? [phone, ...all] : all;
}

export function Look({ project }: { project: Project }) {
  const { slug, client, colours, typefaces, film, tour, screen, cover, gallery, arrange } = project;
  const phones = phonesOf(project);
  const type = letters[slug] ?? [];
  const wide = arrange === 'full' ? gallery[0] : undefined, others = wide ? gallery.slice(1) : gallery;
  if (!colours.length && !typefaces && !tour && !film && !gallery.length) return null;
  // The short film plays at the top of the page. A phone shows the website for phones there, and the film here.
  const moving = tour ?? film;
  const screens = phones.length > 1 && (
    <ul className="phones" data-show>
      {phones.map((p) => <li key={p.src}><Image src={p.src} alt={p.alt} width={p.width} height={p.height} quality={85} sizes="20vw" /></li>)}
    </ul>
  );
  return (
    <section className="section look" aria-labelledby="look-title">
      <div className="head">
        <Title id="look-title" className="t-h2">{colours.length || typefaces ? 'Colour and type' : 'Up close'}</Title>
        <dl className="head__note look__facts">
          {colours.length > 0 && <div><dt className="sr-only">Colours</dt><dd><ul className="swatches t-label">{[...new Set(colours)].map((c) => <li key={c}><i style={{ background: c }} />{c.toUpperCase()}</li>)}</ul></dd></div>}
          {typefaces && !type.length && <div><dt className="t-label c-muted">Typefaces</dt><dd className="t-body-l">{typefaces}</dd></div>}
        </dl>
      </div>
      {(type.length > 0 || moving || screens) && (
        <div className={`look__row${type.length ? '' : ' look__row--alone'}`}>
          {type.length > 0 && <div className="look__type">{type.map((t) => <Letters key={t.name} {...t} />)}</div>}
          {moving && <Film className={tour ? '' : 'film--phone'} src={moving} poster={getImageProps({ src: (screen ?? cover).src, alt: '', width: 540, height: 338, quality: 85 }).props.src} label={`${client} website in use`} />}
          {!tour && screens}
        </div>
      )}
      {tour && screens}
      {wide && <div className="look__wide" data-show><Image src={wide.src} alt={wide.alt} fill quality={85} sizes="98vw" /></div>}
      {others.length > 0 && (
        <div className={`gallery${arrange ? ` gallery--${arrange}` : ''}`} style={{ '--count': others.length } as CSSProperties}>
          {others.map((g, i) => (
            <div key={g.src} className="gallery__image" data-show>
              <Image src={g.src} alt={g.alt} fill quality={85} sizes={sizes(arrange, i, others.length)} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
