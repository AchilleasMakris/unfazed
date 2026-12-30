// Where the path runs, part by part of the homepage and for each size. Rows and columns count from 0.
// It leaves one part where the next one takes it up.
import { walk } from '@/components/tiles';
import type { Lay } from '@/components/Road';

/** Lies on the lower edge of the opening: the upper rows are there only on a high window. */
export const heroRoad: readonly Lay[] = [
  { on: 'is-wide', cols: 18, rows: 14, road: walk(0, 17, 'U', 'D6 L2 D2 R1 D2 L3 U1 L2 D3 R4 D1 R1 D1'), fills: [[5, 16, 'deep'], [7, 14, 'raised'], [10, 17, 'blue'], [12, 13, 'deep'], [12, 17, 'raised'], [13, 11, 'raised']] },
  { on: 'is-mid', cols: 12, rows: 9, road: walk(5, 11, 'R', 'L4 D2 R3 D2'), fills: [[4, 10, 'raised'], [6, 11, 'deep'], [8, 8, 'raised'], [7, 11, 'raised']] },
  { on: 'is-tall', cols: 12, rows: 9, road: walk(0, 11, 'R', 'L4 D2 L3 D3 R3 U1 R3 D5'), fills: [[1, 9, 'deep'], [3, 6, 'raised'], [6, 11, 'deep'], [7, 8, 'raised'], [6, 5, 'raised']] },
  { on: 'is-small', cols: 6, rows: 6, road: walk(1, 5, 'R', 'L2 D1 L2 D2 R2 U1 R1 D3'), fills: [[0, 4, 'raised'], [2, 5, 'deep'], [5, 2, 'raised'], [3, 2, 'raised']] },
];

/** Beside the title of the five websites, and then below them. */
export const sitesRoad: readonly Lay[] = [
  { on: 'is-wide', cols: 18, rows: 8, road: walk(0, 16, 'U', 'D2 L2 D1 L2 D3 R3 U2 R2 D4'), fills: [[1, 14, 'raised'], [3, 16, 'deep'], [5, 13, 'raised'], [7, 13, 'raised']] },
  { on: 'is-mid is-tall', cols: 12, rows: 8, road: walk(0, 10, 'U', 'D3 R1 D5'), fills: [[3, 9, 'raised'], [5, 10, 'deep']] },
  { on: 'is-small', cols: 6, rows: 4, road: walk(0, 4, 'U', 'R1 D4') },
];

/** Longer than its part, which cuts it off: the text decides how high that is. */
export const introRoad: readonly Lay[] = [
  { on: 'is-wide', cols: 18, rows: 10, road: walk(0, 1, 'U', 'D3 R3 D2 L2 D2 R1 D8'), fills: [[2, 4, 'raised'], [4, 2, 'deep'], [6, 4, 'raised'], [8, 1, 'raised']] },
  { on: 'is-mid is-tall', cols: 12, rows: 10, road: walk(0, 1, 'U', 'D3 L1 D3 R1 D10'), fills: [[4, 1, 'raised'], [7, 0, 'deep']] },
  { on: 'is-small', cols: 6, rows: 2, road: walk(0, 0, 'L', 'R2 D1 R2 U1 R2'), fills: [[1, 1, 'raised'], [0, 3, 'deep']] },
];

/** Above the services it leaves to the right. */
export const servicesRoad: readonly Lay[] = [
  { on: 'is-wide', cols: 18, rows: 3, road: walk(0, 3, 'U', 'D1 R7 D1 R4 U1 R4'), fills: [[1, 13, 'deep'], [0, 10, 'raised']] },
  { on: 'is-mid is-tall', cols: 12, rows: 1, road: walk(0, 1, 'U', 'L2') },
];

/** The five stages in one line. */
export const processRoad: readonly Lay[] = [
  { on: 'is-wide', cols: 18, rows: 1, road: walk(0, 0, 'L', 'R18') },
];

const closing = walk(0, 5, 'R', 'L4');
/** The end of the path: the button. */
export const yoursRoad: readonly Lay[] = [
  { on: 'is-wide', cols: 18, rows: 11, road: walk(1, 17, 'R', 'L3 D2 R2 D6') },
  { on: 'is-mid is-tall', cols: 12, rows: 10, road: walk(7, 11, 'R', 'L1 D1') },
  { on: 'is-small', cols: 6, rows: 1, road: closing },
];
export const closingRoad: readonly Lay[] = [
  { on: 'is-wide', cols: 18, rows: 8, road: walk(1, 17, 'R', 'L3 D2 R2 D3') },
  { on: 'is-mid is-tall', cols: 12, rows: 8, road: walk(3, 11, 'R', 'L1 D3') },
  { on: 'is-small', cols: 6, rows: 1, road: closing },
];

/** The inner pages. On all of them it starts at the button in the menu. */
const page = (steps: string, fills: Lay['fills'], mid = 'D5 L3 D3', small = 'L3 D2'): readonly Lay[] => [
  { on: 'is-wide', cols: 18, rows: 9, road: walk(0, 17, 'U', steps), fills },
  { on: 'is-mid is-tall', cols: 12, rows: 8, road: walk(0, 11, 'U', mid), fills: [[5, 7, 'raised'], [6, 10, 'deep']] },
  { on: 'is-small', cols: 6, rows: 8, road: walk(6, 5, 'R', small), fills: [[7, 1, 'deep']] },
];
export const workRoad = page('D3 L2 U1 L3 D3 R2 D4', [[3, 14, 'raised'], [5, 13, 'deep'], [1, 13, 'raised'], [7, 12, 'raised'], [6, 16, 'raised']]);
export const servicesPageRoad = page('D2 L3 D2 R1 D2 L3 D3', [[1, 15, 'raised'], [4, 13, 'deep'], [7, 14, 'raised'], [3, 16, 'raised']]);
export const studioRoad = page('D3 L3 D1 L1 D2 R5', [[2, 15, 'raised'], [4, 15, 'deep'], [7, 14, 'raised'], [5, 16, 'raised']], 'D4 L3 D2 R4', 'L3 D1 R4');
export const lostRoad = page('D3 L4 D3 R3 U1 R1 D4', [[2, 15, 'raised'], [5, 14, 'deep'], [7, 15, 'raised']]);
