// What a website does, one sentence at a time, each with the part of the website that it is about.
import { getImageProps } from 'next/image';
import type { Part, Picture } from '@/content/types';

function View({ part: { picture, phone }, phones }: { part: Part; phones: boolean }) {
  const sized = ({ src, alt, width, height }: Picture, sizes: string) => getImageProps({ src, alt, width, height, quality: 85, sizes, loading: 'lazy' }).props;
  const tall = phones && phone && sized(phone, '60vw');
  return (
    <div className="part__view" data-show>
      <picture>
        {tall && <source media="(max-width: 809.98px) and (min-height: 520.02px)" srcSet={tall.srcSet} sizes={tall.sizes} />}
        {/* eslint-disable-next-line jsx-a11y/alt-text -- the text comes from getImageProps */}
        <img {...sized(picture, '(max-width: 809px) 96vw, 64vw')} />
      </picture>
    </div>
  );
}

export function Tour({ parts }: { parts: readonly Part[] }) {
  const phones = parts.every((p) => p.phone); // or a phone shows the computer in all of them
  return (
    <section className={`section tour${phones ? ' has-phones' : ''}`} aria-labelledby="tour-title">
      <h2 id="tour-title" className="t-h5 c-accent">What the site does</h2>
      <ol className="tour__parts">
        {parts.map((part) => <li key={part.text} className="part"><p className="part__text t-h5">{part.text}</p><View part={part} phones={phones} /></li>)}
      </ol>
    </section>
  );
}
