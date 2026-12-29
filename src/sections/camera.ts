// The camera that moves into the blue corner of the symbol at the start and out of it at the end.
import { CORNER, INNER, OUTER } from '@/components/symbol';
import { isCalm } from '@/engine';

/** Where the symbol is on a sheet: the size of one of its units in pixels, and its zero point. */
export type View = { scale: number; x: number; y: number };

/** The largest part of the blue corner that has the shape of the window, filling the window. */
export function insideCorner(width: number, height: number): View {
  const right = 20.4, bottom = -0.6;
  let best = { scale: Infinity, left: 0 };
  for (let left = 1; left > -45; left -= 0.5) {
    const top = left >= 0 ? -97 : -78 + Math.sqrt(59 ** 2 - (left + 59) ** 2) + 0.6; // the edge of the bend
    const scale = Math.max(width / (right - left), height / (bottom - top));
    if (scale < best.scale) best = { scale, left };
  }
  return { scale: best.scale, x: width - right * best.scale, y: height - bottom * best.scale };
}

/** Where an SVG of the symbol stands inside `box`. */
export function viewOf(svg: SVGSVGElement, box: DOMRect): View {
  const matrix = svg.getScreenCTM()!;
  return { scale: matrix.a, x: matrix.e - box.left, y: matrix.f - box.top };
}

/** On the way from one view to another. One point of the window stays where it is. */
export function between(from: View, to: View, way: number): View {
  const scale = from.scale * (to.scale / from.scale) ** way;
  const part = (scale - from.scale) / (to.scale - from.scale);
  return { scale, x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part };
}

/** A canvas that paints the symbol in flat colours. */
export function symbolSheet(canvas: HTMLCanvasElement, laneColour: string) {
  const pen = canvas.getContext('2d')!;
  const lanes = new Path2D(`${INNER} ${OUTER}`), corner = new Path2D(CORNER);
  let ratio = 1;
  return {
    size(width: number, height: number) {
      // Sharp on good screens, never more pixels than an old computer can fill.
      ratio = Math.min(devicePixelRatio, 2, Math.sqrt((isCalm() ? 1e6 : 4e6) / (width * height)));
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    },
    paint({ scale, x, y }: View, opacity = 1) {
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, canvas.width, canvas.height);
      if (!opacity) return;
      pen.setTransform(scale * ratio, 0, 0, scale * ratio, x * ratio, y * ratio);
      pen.globalAlpha = opacity;
      pen.fillStyle = laneColour;
      pen.fill(lanes);
      pen.fillStyle = '#8aa4ff';
      pen.fill(corner);
    },
  };
}
