import { CORNER, INNER, OUTER } from './symbol';

// Each lane of the symbol is uncovered by a wide stroke that runs along its middle: straight, around the quarter turn, and up.
const LANES = [
  { shape: INNER, way: 'M-88-57H-59A21 21 0 0 0-38-78V-102', width: 18, fill: 'var(--cream)' },
  { shape: OUTER, way: 'M-88-34H-59A44 44 0 0 0-15-78V-102', width: 18, fill: 'var(--cream)' },
  { shape: CORNER, way: 'M-100 7H-59A85 85 0 0 0 26-78V-104', width: 56, fill: 'var(--blue)' },
];

/** The first moment of a visit. It is only shown while <html> has `is-opening`, see engine/opening.ts. */
export function Opening() {
  return (
    <div id="opening" className="opening" aria-hidden="true" suppressHydrationWarning>
      <div className="opening__ground" />
      <svg viewBox="-96 -100 117 100">
        {LANES.map(({ way, width }, i) => <mask key={way} id={`lane-${i}`} maskUnits="userSpaceOnUse" x="-96" y="-100" width="117" height="100"><path d={way} pathLength={1} fill="none" stroke="#fff" strokeWidth={width} /></mask>)}
        {LANES.map(({ shape, fill }, i) => <path key={shape} d={shape} fill={fill} mask={`url(#lane-${i})`} />)}
      </svg>
      <div className="opening__row"><span className="opening__trail" /><span className="opening__cell"><span className="opening__number" suppressHydrationWarning>0</span></span></div>
    </div>
  );
}
