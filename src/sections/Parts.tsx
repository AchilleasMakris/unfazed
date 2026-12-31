import { getImageProps } from 'next/image';
import { keepHyphens } from '@/components/hang';
import { Title } from '@/components/Title';
import type { Part, Picture, Project } from '@/content/types';

const PHONE = '(max-width: 37.49em)';

function View({ part: { picture, phone }, phones, wide }: { part: Part; phones: boolean; wide: boolean }) {
  const sized = ({ src, alt, width, height }: Picture, sizes: string) => getImageProps({ src, alt, width, height, quality: 85, sizes, loading: 'lazy' }).props;
  const tall = phones && phone && sized(phone, '70vw');
  return (
    <picture className="part__view">
      {tall && <source media={PHONE} srcSet={tall.srcSet} sizes={tall.sizes} />}
      {/* eslint-disable-next-line jsx-a11y/alt-text -- the text comes from getImageProps */}
      <img {...sized(picture, wide ? '100vw' : '(max-width: 599px) 96vw, 49vw')} />
    </picture>
  );
}

/** What a website does, one sentence at a time, each under the part of the website that it is about. The first is large and the others stand in pairs. */
export function Parts({ parts }: Pick<Project, 'parts'>) {
  const phones = parts.every((p) => p.phone); // or a phone shows the computer in all of them
  return (
    <section className={`g parts${phones ? ' has-phones' : ''}`} aria-labelledby="parts-title">
      <div className="tile tile--fit parts__head"><Title id="parts-title" className="x-l">What the site does</Title></div>
      <ol className="parts__list">
        {parts.map((part, i) => {
          const wide = parts.length !== 2 && (i === 0 || (i === parts.length - 1 && i % 2 === 1)); // alone in its row
          const right = !wide && (parts.length === 2 ? i === 1 : i % 2 === 0);
          return <li key={part.text} className={`part${wide ? ' part--wide' : right ? ' part--right' : ''}`} data-settle=""><View part={part} phones={phones} wide={wide} /><div className="tile tile--free"><p className="x-s">{keepHyphens(part.text)}</p></div></li>;
        })}
      </ol>
    </section>
  );
}
