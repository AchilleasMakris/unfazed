import type { CSSProperties } from 'react';

/** The air on the left of a capital, as a part of its size. A straight stem has 0.086, which is the usual amount in grid.css. */
const AIR: Record<string, number> = { A: 0.02, C: 0.044, G: 0.044, J: 0.061, O: 0.044, Q: 0.044, S: 0.054, T: 0.012, U: 0.071, V: 0.02, W: 0.038, X: 0.014, Y: 0, Z: 0.028, 4: 0.028, 5: 0.059 };

/** A large title goes back by the air of its first letter, so what is seen starts at the inset of its tile, whatever the letter. */
export function hang(text: string) {
  const air = AIR[text.trim()[0]];
  return air === undefined ? undefined : { '--hang': `${-air}em` } as CSSProperties;
}

/** A name of three words breaks after the first, so the last one never stands alone. */
export const keepEnd = (text: string) => text.replace(/^(.+ \S+) (\S+)$/, '$1\u00a0$2');

/** An invisible sign after a hyphen keeps "wood-fired" on one line. */
export const keepHyphens = (text: string) => text.replace(/-(?=\S)/g, '-\u2060');
