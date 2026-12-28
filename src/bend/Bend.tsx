import type { CSSProperties } from 'react';
import { RADII } from './geometry';

const bands = [
  [RADII.corner, 'ground'],
  [RADII.r4, 'lane'],
  [RADII.r3, 'ground'],
  [RADII.r2, 'lane'],
  [RADII.r1, 'ground'],
] as const;

/**
 * The symbol at any size, drawn flat with nested boxes. Set `--bu` (one unit), `--sr` and `--sb`
 * (thickness of the corner on the right and at the bottom) on a parent.
 */
export function Bend({ className = '' }: { className?: string }) {
  return (
    <div className={`bend ${className}`} aria-hidden="true">
      <div className="bend__paint" data-bend-paint />
      {bands.map(([r, kind]) => (
        <i key={r} className={`bend__${kind}`} style={{ '--r': r } as CSSProperties} />
      ))}
    </div>
  );
}
