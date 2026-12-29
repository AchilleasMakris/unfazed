import { useId, type CSSProperties } from 'react';
import { CORNER, INNER, OUTER } from './symbol';

// The shape of each part, and the line in the middle of it that draws it.
const line = (radius: number) => `M-100 ${-78 + radius}H-59A${radius} ${radius} 0 0 0 ${-59 + radius} -78V-104`;
const PARTS = [{ shape: INNER, way: line(21), width: 20 }, { shape: OUTER, way: line(44), width: 20 }, { shape: CORNER, way: line(85), width: 60 }];

/** Hidden and drawn: the values for `strokeDashoffset` of the three `.drawing__brush`. */
export const UNDRAWN = { strokeDashoffset: 1.02, autoRound: false }, DRAWN = { strokeDashoffset: 0, autoRound: false };

/** The symbol in three parts, each with a brush that can draw it. `fills`: other colours than ours. */
export function Drawing({ fills }: { fills?: readonly string[] }) {
  const id = useId();
  return (
    <svg className="drawing" viewBox="-97 -101 119 102" aria-hidden="true" focusable="false">
      {PARTS.map(({ way, width }, i) => (
        <mask key={way} id={`${id}${i}`} maskUnits="userSpaceOnUse" x="-100" y="-104" width="125" height="108"><path className="drawing__brush" d={way} pathLength={1} fill="none" stroke="#fff" strokeWidth={width} strokeDasharray="1.01 2" /></mask>
      ))}
      {PARTS.map(({ shape }, i) => <g key={i} style={{ '--i': i } as CSSProperties}>{!fills && <path className="drawing__outline" d={shape} />}<path className="drawing__part" d={shape} style={fills && { fill: fills[i] }} mask={`url(#${id}${i})`} /></g>)}
    </svg>
  );
}
