import type { ImageLoaderProps } from 'next/image';

/** The address of a picture at one width. Pictures from the CMS are made by Sanity, the rest by scripts/images.mjs. */
export default function loader({ src, width, quality = 75 }: ImageLoaderProps): string {
  if (src.startsWith('https://cdn.sanity.io/')) {
    const url = new URL(src);
    Object.entries({ w: width, q: quality, fit: 'max', auto: 'format' }).forEach(([key, value]) => url.searchParams.set(key, String(value)));
    return url.href;
  }
  // While developing nothing is made: the picture itself is shown.
  if (process.env.NODE_ENV === 'development') return `${src}?w=${width}`;
  return `/_img${src}-${width}-${quality}.webp`;
}
