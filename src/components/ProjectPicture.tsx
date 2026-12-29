import { getImageProps } from 'next/image';
import type { Picture, Project } from '@/content/types';

const PHONE = '(max-width: 809.98px) and (min-height: 520.02px)'; // on its side it shows the website of a computer

/** The first view of a client's website: the one for phones on a phone. A project without a picture of its website shows its cover. */
export function ProjectPicture({ project: { screen, phone, cover }, sizes, first = false }: { project: Project; sizes: string; first?: boolean }) {
  const sized = ({ src, alt, width, height }: Picture, room: string) => getImageProps({ src, alt, width, height, quality: 85, sizes: room, loading: first ? 'eager' : 'lazy', fetchPriority: first ? 'high' : undefined }).props;
  const tall = screen && phone && sized(phone, '92vw');
  return (
    <picture>
      {tall && <source media={PHONE} srcSet={tall.srcSet} sizes={tall.sizes} />}
      {/* eslint-disable-next-line jsx-a11y/alt-text -- the text comes from getImageProps */}
      <img {...sized(screen ?? cover, sizes)} />
    </picture>
  );
}
