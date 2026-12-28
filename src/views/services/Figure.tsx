import type { Service } from '@/content';

// Each figure is the bend doing that job: laid out, constructed, narrowed to one line, and moving.
// Drawn in the units of the logo file, with the centre of the turn at (56, 44).
const CX = 56;
const CY = 44;
const bend = (r: number, from = -10, to = -10) => `M${from} ${CY + r}H${CX}A${r} ${r} 0 0 0 ${CX + r} ${CY}V${to}`;

function Web() {
  const rows = [24.4, 51];
  return (
    <>
      {rows.map((r) => <path key={r} d={bend(r)} className="fig__lane" />)}
      <g className="fig__page">
        <path d="M22 22H92V62A14 14 0 0 1 78 76H22Z" className="fig__sheet" />
        <path d="M30 36H64M30 45H54" className="fig__type" />
        <path d="M30 58H46" className="fig__button" />
        <path d="M66 54H84V62A6 6 0 0 1 78 68H66Z" className="fig__fill" />
      </g>
    </>
  );
}

function Identity() {
  const radii = [15.08, 33.64, 41.76, 60.32];
  return (
    <>
      <path d={bend(24.36)} className="fig__lane" />
      <path d={bend(51.04)} className="fig__lane" />
      {radii.map((r) => <circle key={r} cx={CX} cy={CY} r={r} className="fig__guide" pathLength={1} />)}
      <path d={`M${CX} -10V130M-10 ${CY}H150`} className="fig__guide" pathLength={1} />
      <circle cx={CX} cy={CY} r="2" className="fig__fill" />
    </>
  );
}

function Strategy() {
  const starts = [-34, -22, -11, 0, 11, 22, 34];
  return (
    <>
      {starts.map((s) => (
        <path key={s} d={`M-10 ${66 + s}C24 ${66 + s} 16 66 44 66`} className="fig__idea" />
      ))}
      <path d="M44 66H56A40 40 0 0 0 96 26V-10" className="fig__one" />
    </>
  );
}

function Motion() {
  // Positions of one dot on the `bend` ease, so the gaps show how it speeds up and slows down.
  const steps = [0, 0.02, 0.07, 0.17, 0.36, 0.62, 0.8, 0.9, 0.96, 1];
  const at = (k: number) => {
    const half = (Math.PI * 37.7) / 4;
    const l = -64 + k * 128;
    if (l < -half) return [CX + l + half, CY + 37.7];
    if (l > half) return [CX + 37.7, CY - (l - half)];
    const a = Math.PI / 4 + l / 37.7;
    return [CX + Math.sin(a) * 37.7, CY + Math.cos(a) * 37.7];
  };
  return (
    <>
      <path d={bend(37.7)} className="fig__guide" />
      {steps.map((k, i) => {
        const [x, y] = at(k);
        return <circle key={k} cx={x.toFixed(2)} cy={y.toFixed(2)} r="4.6" className="fig__ghost" style={{ opacity: 0.12 + i * 0.05 }} />;
      })}
      <circle r="5.4" className="fig__dot" style={{ offsetPath: `path("${bend(37.7, 22, 12)}")` }} />
    </>
  );
}

const figures = { web: Web, identity: Identity, strategy: Strategy, motion: Motion } as const;

export function Figure({ id }: { id: Service['id'] }) {
  const Drawing = figures[id];
  return (
    <svg className={`fig fig--${id}`} viewBox="0 0 120 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <Drawing />
    </svg>
  );
}
