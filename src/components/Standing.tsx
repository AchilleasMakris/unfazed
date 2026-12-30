import Image, { type StaticImageData } from 'next/image';

export interface Drawing { src: StaticImageData; alt: string; name: string }

/** What stands, stands on a blue base, one cell high: the rule for every drawing of the site. `first`: it is there as the page opens, and does not wait to be scrolled to. */
export function Standing({ src, alt, name, first = false }: Drawing & { first?: boolean }) {
  return (
    <div className={`stand stand--${name}`} data-settle={first ? undefined : ''}>
      <div className="stand__art"><Image src={src} alt={alt} unoptimized {...(first ? { preload: true } : { loading: 'lazy' as const })} /></div>
    </div>
  );
}
