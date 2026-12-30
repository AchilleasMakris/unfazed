import type { CSSProperties } from 'react';
import Image from 'next/image';
import type { Project } from '@/content/types';

const sizesOf = (arrange: Project['arrange'], i: number, count: number) => {
  if (arrange === 'row') return `(max-width: 809px) ${i === 0 && count % 2 ? 96 : 48}vw, ${Math.ceil(98 / count)}vw`;
  const alone = count !== 2 && (i === 0 || (i === count - 1 && i % 2 === 1)); // a row of its own, see project.css
  return alone ? '98vw' : '(max-width: 809px) 96vw, 49vw';
};

/** Details of the design, or photos of the client: upright side by side, or a wide one above two others. */
export function Gallery({ gallery, arrange }: Pick<Project, 'gallery' | 'arrange'>) {
  return (
    <div className={`gallery${arrange ? ` gallery--${arrange}` : ''}${gallery.length === 4 ? ' gallery--four' : ''}`} style={{ '--count': gallery.length } as CSSProperties}>
      {gallery.map((g, i) => <div key={g.src} className="gallery__image" data-settle=""><Image src={g.src} alt={g.alt} fill quality={85} sizes={sizesOf(arrange, i, gallery.length)} /></div>)}
    </div>
  );
}
