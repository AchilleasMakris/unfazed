import { getImageProps } from 'next/image';
import type { Project } from '@/content';

/** The first view of a client's website, as people see it: the phone version on a window that stands up. */
export function Screen({ project: { screen, phone, cover } }: { project: Project }) {
  const wide = screen ?? cover;
  const common = { alt: wide.alt, quality: 85, loading: 'lazy' } as const;
  const { props: { srcSet, ...rest } } = getImageProps({ ...common, src: wide.src, width: wide.width, height: wide.height, sizes: 'max(100vw, 160vh)' });
  const tall = phone && getImageProps({ ...common, src: phone.src, width: phone.width, height: phone.height, sizes: 'max(100vw, 47vh)' }).props;
  return (
    <picture>
      {tall && <source media="(max-aspect-ratio: 4/5)" srcSet={tall.srcSet} sizes={tall.sizes} />}
      {/* eslint-disable-next-line jsx-a11y/alt-text -- the text is in `rest` */}
      <img {...rest} srcSet={srcSet} className={screen ? undefined : 'is-cover'} />
    </picture>
  );
}
