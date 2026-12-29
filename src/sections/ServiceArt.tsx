// A picture for each service, made from the lanes and the bend of the symbol. They fill any shape:
// what matters stays in the middle, the lines run on past every edge.
import Image from 'next/image';
import type { CSSProperties } from 'react';

const INPUTS = [90, 190, 290, 390, 490, 590, 690];
const BENDS = [40, 95, 150, 205, 260, 315, 370, 425, 480];
const SCREENS = ['/work/allie-wine-office/2.jpg', '/work/nonna-rossa/1.jpg', '/work/swish/1.jpg'];

const canvas = { viewBox: '0 0 800 800', preserveAspectRatio: 'xMidYMid slice', focusable: false } as const;
const order = (i: number) => ({ '--i': i }) as CSSProperties;

/** Many opinions go in, one idea comes out. */
const Strategy = () => (
  <svg {...canvas} fill="none">
    {INPUTS.map((y, i) => {
      const d = `M-900 ${y}H40C250 ${y} 230 ${540 + i * 9} 430 ${540 + i * 9}`;
      return <g key={y}><path d={d} stroke="#111318" strokeWidth="5" /><path className="art__run" style={order(i)} d={d} pathLength={100} stroke="#f1f2f5" strokeWidth="5" strokeLinecap="round" /></g>;
    })}
    <path d="M400 567H440A130 130 0 0 0 570 437V-900" stroke="#111318" strokeWidth="62" />
  </svg>
);

/** The symbol on its construction lines. */
const Identity = () => (
  <svg {...canvas} fill="none">
    <g transform="translate(562 640) scale(4.3)">
      <path fill="#111318" d="M-84.4-42H-59c19.88 0 36-16.12 36-36v-20.4c0-.93.67-1.6 1.6-1.6h12.8c.93 0 1.6.67 1.6 1.6V-78c0 28.72-23.28 52-52 52h-25.4c-.93 0-1.6-.67-1.6-1.6v-12.8c0-.93.67-1.6 1.6-1.6M-84.4-65H-59c7.18 0 13-5.82 13-13v-20.4c0-.93.67-1.6 1.6-1.6h12.8c.93 0 1.6.67 1.6 1.6V-78c0 16.02-12.98 29-29 29h-25.4c-.93 0-1.6-.67-1.6-1.6v-12.8c0-.93.67-1.6 1.6-1.6" />
      <path fill="#8aa4ff" d="M-93.6-19H-59c32.58 0 59-26.42 59-59v-19.6c0-1.39 1.01-2.4 2.4-2.4h16.2c1.39 0 2.4 1.01 2.4 2.4v95.2C21-1.01 19.99 0 18.6 0H-93.6C-94.99 0-96-1.01-96-2.4v-14.2c0-1.39 1.01-2.4 2.4-2.4" />
      <g className="art__plan" stroke="#3452c7" strokeWidth="0.28">
        {[13, 29, 36, 52, 59].map((r, i) => <circle key={r} cx="-59" cy="-78" r={r} pathLength={1} style={order(i)} />)}
        {[-96, -86, -59, 0, 21].map((x) => <path key={x} d={`M${x}-400V300`} opacity="0.45" />)}
        {[-100, -78, -19, 0].map((y) => <path key={y} d={`M-400 ${y}H300`} opacity="0.45" />)}
      </g>
    </g>
  </svg>
);

/** Three of our own sites. */
const Web = () => (
  <div className="art__screens">
    {SCREENS.map((src, i) => <div key={src} className="art__screen" style={order(i)}><Image src={src} alt="" fill quality={85} sizes="(max-width: 1199px) 90vw, 760px" /></div>)}
  </div>
);

/** One bend, seen over and over while it moves. */
const Motion = () => (
  <svg {...canvas} fill="none" stroke="#8aa4ff" strokeWidth="30">
    {BENDS.map((r, i) => <path key={r} className="art__wave" style={order(i)} d={`M-900 ${250 + r}H230A${r} ${r} 0 0 0 ${230 + r} 250V-900`} />)}
  </svg>
);

const pictures: Record<string, { Picture: () => React.ReactNode; ground: string }> = {
  'brand-strategy': { Picture: Strategy, ground: 'on-blue' },
  'visual-identity': { Picture: Identity, ground: 'on-light' },
  'web-design': { Picture: Web, ground: 'art--surface' },
  'motion-systems': { Picture: Motion, ground: 'art--night' },
};

/** Decoration: the name and the text of the service are always next to it. */
export function ServiceArt({ id, className = '' }: { id: string; className?: string }) {
  const { Picture, ground } = pictures[id];
  return <div className={`art ${ground} ${className}`} aria-hidden="true"><Picture /></div>;
}
