// A picture for each service. They fill any shape: what matters stays in the middle, and the lines run
// on past every edge.
import Image from 'next/image';
import type { CSSProperties } from 'react';

const canvas = { viewBox: '0 0 800 800', preserveAspectRatio: 'xMidYMid slice', focusable: false } as const;
const order = (i: number) => ({ '--i': i }) as CSSProperties;

/** Three websites of our clients. */
const SCREENS = ['/work/allie-wine-office/part-2.jpg', '/work/nonna-rossa/part-2.jpg', '/work/swish/part-3.jpg'];
const Web = () => (
  <div className="art__screens">
    {SCREENS.map((src, i) => <div key={src} className="art__screen" style={order(i)}><Image src={src} alt="" fill quality={85} sizes="(max-width: 1199px) 90vw, 760px" /></div>)}
  </div>
);

/** Many opinions go in, and they come to one point. */
const INPUTS = [60, 145, 230, 315, 400, 485, 570, 655, 740];
const Strategy = () => (
  <svg {...canvas} fill="none">
    {INPUTS.map((y, i) => {
      const d = `M-900 ${y}H90C290 ${y} 270 ${360 + i * 10} 470 ${360 + i * 10}H540`;
      return <g key={y}><path d={d} stroke="#111318" strokeWidth="5" /><path className="art__run" style={order(i)} d={d} pathLength={100} stroke="#f1f2f5" strokeWidth="5" strokeLinecap="round" /></g>;
    })}
    <circle className="art__point" cx="546" cy="400" r="108" fill="#111318" />
  </svg>
);

/** A letter of our own typeface while it is being drawn, with its points and guides. */
const LETTER = 'M287 12Q162 12 93 -32Q24 -76 24 -152Q24 -231 85.5 -272Q147 -313 268 -323L576 -347L576 -239L310 -208Q273 -204 259.5 -194Q246 -184 246 -164Q246 -141 266 -129.5Q286 -118 332 -118Q389 -118 431 -130.5Q473 -143 496 -166.5Q519 -190 519 -224L519 -335Q519 -373 490 -391Q461 -409 399 -409Q339 -409 302.5 -392Q266 -375 254 -341L42 -380Q65 -459 160 -503Q255 -547 403 -547Q570 -547 654.5 -486Q739 -425 739 -304L739 -91L794 0L570 0L538 -60Q507 -27 439.5 -7.5Q372 12 287 12Z';
const HANDLES = 'M287 12L162 12M24 -152L24 -76M24 -152L24 -231M268 -323L147 -313M399 -409L461 -409M399 -409L339 -409M42 -380L65 -459M403 -547L255 -547M403 -547L570 -547M739 -304L739 -425M287 12L372 12M519 -335L519 -373M519 -224L519 -190';
const POINTS = [[287, 12], [24, -152], [268, -323], [576, -347], [576, -239], [310, -208], [246, -164], [332, -118], [519, -224], [519, -335], [399, -409], [254, -341], [42, -380], [403, -547], [739, -304], [739, -91], [794, 0], [570, 0], [538, -60]];
const ENDS = [[162, 12], [24, -76], [24, -231], [147, -313], [461, -409], [339, -409], [65, -459], [255, -547], [570, -547], [739, -425], [372, 12], [519, -373], [519, -190]];
const Identity = () => (
  <svg {...canvas} fill="none">
    <defs><linearGradient id="guides" gradientUnits="userSpaceOnUse" x1="780" y1="0" x2="900" y2="0"><stop stopColor="#3452c7" /><stop offset="1" stopColor="#3452c7" stopOpacity="0" /></linearGradient></defs>
    <g transform="translate(144 571) scale(0.626)">
      <g className="art__guides" stroke="url(#guides)" strokeWidth="2">
        {[12, 0, -535, -547].map((y, i) => <path key={y} d={`M-1500 ${y}H2300`} pathLength={1} style={order(i)} opacity={i % 3 ? 1 : 0.35} />)}
        {[24, 794].map((x, i) => <path key={x} d={`M${x} 1500V-2300`} pathLength={1} style={order(i + 4)} opacity="0.35" />)}
      </g>
      <path d={LETTER} fill="#111318" />
      <path d={HANDLES} stroke="#8aa4ff" strokeWidth="3" />
      <g className="art__points">
        {ENDS.map(([x, y], i) => <circle key={`${x},${y}`} cx={x} cy={y} r="7" fill="#8aa4ff" style={order(i)} />)}
        {POINTS.map(([x, y], i) => <rect key={`${x},${y}`} x={x - 9} y={y - 9} width="18" height="18" fill="#f1f2f5" stroke="#3452c7" strokeWidth="4" style={order(i)} />)}
      </g>
    </g>
  </svg>
);

/** One movement with the same ease, passed on from row to row. The marks behind it show where it is after equal steps of time. */
const ROWS = [100, 200, 300, 400, 500, 600, 700], FROM = 190, WAY = 420;
const STEPS = Array.from({ length: 11 }, (_, i) => { const t = i / 10; return +(FROM + WAY * (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)).toFixed(1); });
const Motion = () => (
  <svg {...canvas} fill="none">
    <defs><linearGradient id="rows" gradientUnits="userSpaceOnUse" x1="600" y1="0" x2="760" y2="0"><stop stopColor="#2c313c" /><stop offset="1" stopColor="#2c313c" stopOpacity="0" /></linearGradient></defs>
    {ROWS.map((y, i) => (
      <g key={y}>
        <path d={`M-900 ${y}H1700`} stroke="url(#rows)" strokeWidth="2" />
        <path d={STEPS.map((x) => `M${x} ${y - 13}v26`).join('')} stroke="#6d7180" strokeWidth="2" />
        <circle className="art__dot" cx={FROM} cy={y} r="35" fill={i === 3 ? '#f1f2f5' : '#8aa4ff'} style={order(i)} />
      </g>
    ))}
  </svg>
);

const pictures: Record<string, { Picture: () => React.ReactNode; ground: string }> = {
  'web-design': { Picture: Web, ground: 'art--surface' },
  'brand-strategy': { Picture: Strategy, ground: 'on-blue' },
  'visual-identity': { Picture: Identity, ground: 'on-light' },
  'motion-systems': { Picture: Motion, ground: 'art--night' },
};

/** Decoration: the name and the text of the service are always next to it. `alive`: it moves while it can be seen. */
export function ServiceArt({ id, className = '', alive }: { id: string; className?: string; alive?: boolean }) {
  const { Picture, ground } = pictures[id];
  return <div className={`art ${ground} ${className}`} data-alive={alive ? '' : undefined} aria-hidden="true"><Picture /></div>;
}
