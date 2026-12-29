/**
 * Fits cards into rows of 12 columns. The last card of a row grows to fill it, so any mix of widths
 * gives a wall without gaps.
 */
export function fillRows(spans: readonly number[]): number[] {
  const out = [...spans];
  let used = 0;
  out.forEach((span, i) => {
    used += span;
    const next = out[i + 1];
    if (next === undefined || used + next > 12) {
      out[i] = span + 12 - used;
      used = 0;
    }
  });
  return out;
}
