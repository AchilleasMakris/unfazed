import type { CSSProperties } from 'react';

const NEAR: [string, string][] = [['WAVYΑΥτ', '0em'], ['TΤ', '-0.022em'], ['SCOGQΟΣ4', '-0.032em']];

/** A letter has a little air on its left, and not every letter the same: an L more than a W. A large title goes back by that much, so what is seen starts at the inset of its tile. The usual amount is in grid.css. */
export function hang(text: string) {
  const own = NEAR.find(([letters]) => letters.includes(text.trim()[0]))?.[1];
  return own ? { '--hang': own } as CSSProperties : undefined;
}

/** An invisible sign after a hyphen keeps "wood-fired" on one line. */
export const keepHyphens = (text: string) => text.replace(/-(?=\S)/g, '-\u2060');
