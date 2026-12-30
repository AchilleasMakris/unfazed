import type { StaticImageData } from 'next/image';
import { Living } from './Living';

export interface Drawing { src: StaticImageData; alt: string; name: string }

/** What stands, stands on a blue base, one cell high: the rule for every drawing of the site. `first`: it is there as the page opens, and does not wait to be scrolled to. */
export function Standing({ first = false, ...drawing }: Drawing & { first?: boolean }) {
  return (
    <div className={`stand stand--${drawing.name}`} data-settle={first ? undefined : ''}>
      <div className="stand__art"><Living {...drawing} first={first} /></div>
    </div>
  );
}
