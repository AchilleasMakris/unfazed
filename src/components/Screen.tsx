import { getImageProps } from 'next/image';
import type { Project } from '@/content';

/** The files for the first view of a client's website: the phone version for a window that stands up. */
export function screenSources({ screen, phone, cover }: Project) {
  const wide = screen ?? cover;
  const sized = (picture: typeof wide, sizes: string) => getImageProps({ src: picture.src, alt: picture.alt, width: picture.width, height: picture.height, quality: 85, sizes }).props;
  const { src, srcSet, sizes, width, height, style, alt } = sized(wide, 'max(100vw, 160vh)');
  const tall = phone && sized(phone, 'max(100vw, 47vh)');
  return { image: { src, srcSet, sizes, width, height, style, alt }, tall: tall && { media: '(max-aspect-ratio: 4/5)', srcSet: tall.srcSet, sizes: tall.sizes } };
}

/** The first view of a client's website, as people see it. `first`: it is what the page opens with. */
export function Screen({ project, first = false }: { project: Project; first?: boolean }) {
  const { image, tall } = screenSources(project);
  return (
    <picture>
      {tall && <source {...tall} />}
      {/* eslint-disable-next-line jsx-a11y/alt-text -- the text is in `image` */}
      <img loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : undefined} decoding="async" {...image} className={project.screen ? undefined : 'is-cover'} />
    </picture>
  );
}
