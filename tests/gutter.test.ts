import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (file: string) => readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8');

// The margin of a phone is written twice: in the grid, and in the script that runs before the styles are there.
test('the head and the grid agree about the margin of a phone', () => {
  const grid = read('styles/grid.css'), shell = read('app/RootShell.tsx');
  const gutter = Number(grid.match(/--cols: 6; --gutter: (\d+)px/)?.[1]);
  assert.ok(gutter >= 12, 'a phone has a margin');
  const taken = [...shell.matchAll(/c===6\?(\d+):0/g)].map((m) => Number(m[1]));
  assert.deepEqual(taken, [gutter * 2, gutter * 2]);
});
