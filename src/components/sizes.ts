import type { Picture } from '@/content';

type Heights = readonly [desktop: number, tablet: number, phone: number];

/**
 * The `sizes` of a picture that fills a box of a set height. Its sides are cut off, so it is often
 * drawn wider than the box, and a file as wide as the box would look blurry.
 */
export function coverSizes({ width, height }: Picture, heights: Heights, box = 'min(100vw, 1440px)') {
  const [desktop, tablet, phone] = heights.map((h) => `max(${Math.ceil((h * width) / height)}px, ${box})`);
  return `(max-width: 809px) ${phone}, (max-width: 1199px) ${tablet}, ${desktop}`;
}
