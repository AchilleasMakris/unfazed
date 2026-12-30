// The path that runs through the grid. It is laid with one tile, the symbol in a square: two lanes that make a
// quarter turn around one corner, and the opposite corner filled. Turned four ways it leads anywhere.
type Side = 'U' | 'D' | 'L' | 'R';
export type Cell = { row: number; col: number; from: Side; to: Side };

const STEP = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] } as const;
const BACK = { U: 'D', D: 'U', L: 'R', R: 'L' } as const;

/** `walk(0, 17, 'U', 'D2 L1 D1')`: starts in row 0, column 17, comes in from above, then two cells down, one to the left, one down and out. */
export function walk(row: number, col: number, from: Side, steps: string): Cell[] {
  const cells: Cell[] = [];
  for (const step of steps.split(' ')) for (let i = 0; i < Number(step.slice(1)); i++) {
    const to = step[0] as Side;
    cells.push({ row, col, from, to });
    row += STEP[to][0];
    col += STEP[to][1];
    from = BACK[to];
  }
  return cells;
}

/** The corner a turn goes around, as a rotation of the tile that goes around its upper left corner. */
const TURN: Record<string, number> = { LU: 0, UL: 0, UR: 90, RU: 90, RD: 180, DR: 180, DL: 270, LD: 270 };
export const isTurn = ({ from, to }: Cell) => from + to in TURN;
export const angleOf = (cell: Cell) => TURN[cell.from + cell.to] ?? (cell.from === 'L' || cell.from === 'R' ? 0 : 90);

// In a cell of 100. The lanes reach one unit into the next cell, so no hairline shows between two of them.
export const TURN_LANES = 'M30-1V0A30 30 0 0 1 0 30H-1M70-1V0A70 70 0 0 1 0 70H-1';
export const STRAIGHT_LANES = 'M-1 30H101M-1 70H101';
export const TURN_CORNER = 'M96 0H100V100H0V96A96 96 0 0 0 96 0Z';
