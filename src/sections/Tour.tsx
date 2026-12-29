// What a website does, one sentence at a time, each under the part of the website that it is about. The
// first picture is large and the others stand in pairs, as on the homepage.
import { getImageProps } from 'next/image';
import { Title } from '@/components/Title';
import type { Part, Picture } from '@/content/types';

function View({ part: { picture, phone }, phones, wide }: { part: Part; phones: boolean; wide: boolean }) {
  const sized = ({ src, alt, width, height }: Picture, sizes: string) => getImageProps({ src, alt, width, height, quality: 85, sizes, loading: 'lazy' }).props;
  const tall = phones && phone && sized(phone, '60vw');
  return (
    <div className="part__view" data-show>
      <picture>
        {tall && <source media="(max-width: 809.98px) and (min-height: 520.02px)" srcSet={tall.srcSet} sizes={tall.sizes} />}
        {/* eslint-disable-next-line jsx-a11y/alt-text -- the text comes from getImageProps */}
        <img {...sized(picture, wide ? '96vw' : '(max-width: 809px) 96vw, 48vw')} />
      </picture>
    </div>
  );
}

export function Tour({ parts }: { parts: readonly Part[] }) {
  // The invisible sign after a hyphen keeps "two-by-two" on one line.
  const phones = parts.every((p) => p.phone); // or a phone shows the computer in all of them
  return (
    <section className={`section tour${phones ? ' has-phones' : ''}`} aria-labelledby="tour-title">
      <Title id="tour-title" className="t-h2">What the site does</Title>
      <ol className="tour__parts">
        {parts.map((part, i) => {
          const wide = parts.length !== 2 && (i === 0 || (i === parts.length - 1 && i % 2 === 1)); // alone in its row
          return <li key={part.text} className={`part${wide ? ' part--wide' : ''}`}><View part={part} phones={phones} wide={wide} /><p className="part__text t-h4">{part.text.replace(/-(?=\S)/g, '-\u2060')}</p></li>;
        })}
      </ol>
    </section>
  );
}
