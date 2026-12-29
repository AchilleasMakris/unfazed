import { getImageProps } from 'next/image';
import type { CSSProperties } from 'react';
import type { Picture, Project } from '@/content/types';

const shape = ({ width, height }: Picture) => +(width / height).toFixed(4);

/**
 * The first view of a client's website, as attributes for a picture: the phone version for a window
 * that stands up. `className` and `style` make it fill the window without its own menu, see
 * components.css. A cover that stands in for a missing website is only cut to fit.
 */
export function screenSources({ screen, phone, cover }: Project) {
  const wide = screen ?? cover;
  const sized = (picture: Picture, sizes: string) => getImageProps({ src: picture.src, alt: picture.alt, width: picture.width, height: picture.height, quality: 85, sizes }).props;
  const { src, srcSet, sizes, width, height, alt } = sized(wide, 'max(100vw, 178vh)');
  const tall = screen && phone && sized(phone, 'max(100vw, 47vh)');
  return {
    image: { src, srcSet, sizes, width, height, alt },
    tall: tall && { media: '(max-aspect-ratio: 4/5)', srcSet: tall.srcSet, sizes: tall.sizes },
    className: screen ? `site${tall ? ' has-phone' : ''}` : 'is-cover',
    style: { '--wide': shape(wide), ...(tall && { '--tall': shape(phone) }) } as CSSProperties,
  };
}

/** `first`: it is what the page opens with, in a frame that has the class and the style already. */
export function Screen({ project, first = false }: { project: Project; first?: boolean }) {
  const { image, tall, className, style } = screenSources(project);
  return (
    <picture>
      {tall && <source {...tall} />}
      {/* eslint-disable-next-line jsx-a11y/alt-text -- the text is in `image` */}
      <img loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : undefined} decoding="async" {...image} {...(!first && { className, style })} />
    </picture>
  );
}
