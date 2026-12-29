/** The place of a photo, in pixels from the corner of the drawing the lanes are in. */
export interface Around { left: number; top: number; right: number; radius: number; unit: number; end: number }

const LANES = [38, 15]; // from the edge of the photo to the middle of each lane, in units of the symbol

/**
 * The two lanes of the symbol: in from the right, around the corner of a photo and down to `end`.
 * Returns `run(y, tails)`: the lanes are drawn down to the height `y`, and `tails` is how much of the
 * end of each lane is left (without it the lanes keep their whole way).
 */
export function stream(svg: SVGSVGElement, { left, top, right, radius, unit, end }: Around, ahead: number) {
  const lanes = [...svg.querySelectorAll('path')].map((path, i) => {
    const out = LANES[i] * unit, r = radius + out, x = (left - out).toFixed(2);
    path.setAttribute('d', `M${right.toFixed(2)} ${(top - out).toFixed(2)}H${(left + radius).toFixed(2)}A${r.toFixed(2)} ${r.toFixed(2)} 0 0 0 ${x} ${(top + radius).toFixed(2)}V${end.toFixed(2)}`);
    path.style.strokeWidth = `${16 * unit}px`;
    const corner = right - left - radius + (Math.PI / 2) * r;
    return { path, corner, length: corner + end - top - radius };
  });
  return (y: number, tails?: readonly (number | undefined)[]) => lanes.forEach(({ path, corner, length }, i) => {
    const turn = top + radius;
    const head = y < turn ? Math.max(0, (y - top + ahead) / (radius + ahead)) * corner : Math.min(length, corner + y - turn);
    const left = tails?.[i], from = left === undefined ? 0 : length - left;
    path.style.visibility = head - from > 0.5 ? 'visible' : 'hidden';
    path.style.strokeDasharray = `${(head - from).toFixed(1)} ${Math.ceil(length) + 9}`;
    path.style.strokeDashoffset = (-from).toFixed(1);
  });
}
