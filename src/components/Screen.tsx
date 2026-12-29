import { getImageProps } from 'next/image';
import type { CSSProperties } from 'react';
import type { Picture, Project } from '@/content/types';

const FIRST = { wide: 1280 / 800, tablet: 820 / 1180, tall: 390 / 844 }; // the windows the pictures were taken in
const shape = ({ width, height }: Picture) => +(width / height).toFixed(4);
/** How much of the picture the first view takes, in percent of its height. */
const view = (picture: Picture, first: number) => `${Math.min(100, (shape(picture) / first) * 100).toFixed(2)}%`;

/**
 * A client's website, as attributes for a picture: the tablet or the phone version for a window that stands up.
 * `className` and `style` make it fill the window from the top, see components.css. A cover that
 * stands in for a missing website is only cut to fit.
 */
export function screenSources({ screen, phone, tablet, cover, centred }: Project) {
  const wide = screen ?? cover, wideView = view(wide, FIRST.wide);
  const sized = (picture: Picture, sizes: string) => getImageProps({ src: picture.src, alt: picture.alt, width: picture.width, height: picture.height, quality: 85, sizes }).props;
  const asWide = (picture: Picture) => `max(100vw, ${Math.ceil(shape(picture) * 100)}vh)`;
  const { src, srcSet, sizes, width, height, alt } = sized(wide, asWide(wide));
  const upright = screen && phone ? [...(tablet ? [[tablet, '(min-width: 700px) and (max-aspect-ratio: 4/5)'] as const] : []), [phone, '(max-aspect-ratio: 4/5)'] as const] : [];
  return {
    image: { src, srcSet, sizes, width, height, alt },
    sources: upright.map(([picture, media]) => { const { srcSet, sizes } = sized(picture, asWide(picture)); return { media, srcSet, sizes }; }),
    className: screen ? `site${phone ? ' has-phone' : ''}${phone && tablet ? ' has-tablet' : ''}` : 'is-cover',
    style: {
      '--wide': shape(wide), '--wide-view': wideView, '--wide-lift': wideView === '100.00%' ? 0.53 : 0.3, // one that scrolls shows the rest by itself
      ...(screen && phone && { '--tall': shape(phone), '--tall-view': view(phone, FIRST.tall) }),
      ...(screen && phone && tablet && { '--tablet': shape(tablet), '--tablet-view': view(tablet, FIRST.tablet) }),
      ...(centred && { '--pan': 'calc((100vw - 100%) / 2)' }),
    } as CSSProperties,
  };
}

/** `first`: it is what the page opens with, in a frame that has the class and the style already. */
export function Screen({ project, first = false }: { project: Project; first?: boolean }) {
  const { image, sources, className, style } = screenSources(project);
  return (
    <picture>
      {sources.map((source) => <source key={source.media} {...source} />)}
      {/* eslint-disable-next-line jsx-a11y/alt-text -- the text is in `image` */}
      <img loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : undefined} decoding="async" {...image} {...(!first && { className, style })} />
    </picture>
  );
}
