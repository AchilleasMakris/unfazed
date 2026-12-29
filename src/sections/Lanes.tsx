// The symbol, very large. It draws itself once when the page opens.
import { CORNER, INNER, OUTER } from '@/components/symbol';

const LANES = [
  { key: 'inner', radius: 21, shape: INNER },
  { key: 'outer', radius: 44, shape: OUTER },
] as const;

// Centre lines: a level run, a quarter turn around (-59, -78), then straight up.
const line = (radius: number, startX: number, endY: number) => `M${startX} ${-78 + radius}H-59A${radius} ${radius} 0 0 0 ${-59 + radius} -78V${endY}`;

export function Lanes() {
  const box = { maskUnits: 'userSpaceOnUse', x: -100, y: -104, width: 125, height: 108 } as const;
  const draw = { className: 'lanes__draw', pathLength: 1, fill: 'none', stroke: '#fff' } as const;
  return (
    <div className="lanes" aria-hidden="true">
      <svg viewBox="-96 -100 117 100" preserveAspectRatio="xMaxYMax meet" focusable="false">
        <defs>
          {LANES.map(({ key, radius }, i) => (
            <mask key={key} id={`lane-${key}`} {...box}><path {...draw} d={line(radius, -90, -104)} strokeWidth="20" style={{ animationDelay: `${0.1 + i * 0.12}s` }} /></mask>
          ))}
          <mask id="lane-corner" {...box}><path {...draw} d={line(85, -100, -106)} strokeWidth="60" style={{ animationDelay: '0.34s' }} /></mask>
        </defs>
        {LANES.map(({ key, shape }) => <g key={key} mask={`url(#lane-${key})`}><path d={shape} fill="var(--lane)" /></g>)}
        <g mask="url(#lane-corner)"><path d={CORNER} fill="var(--turn)" /></g>
      </svg>
    </div>
  );
}
