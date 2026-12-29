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

/** The inner edge of the corner is an arc with this radius around (-59, -78). An arc of 112 or more is outside the corner. */
export const EDGE = 59;
export const CLOSED = 118;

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
    paint({ scale, x, y }: View, visible = true) {
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, canvas.width, canvas.height);
      if (!visible) return;
      pen.setTransform(scale * ratio, 0, 0, scale * ratio, x * ratio, y * ratio);
      pen.fillStyle = laneColour;
      pen.fill(lanes);
      pen.fillStyle = '#8aa4ff';
      pen.fill(corner);
      pen.fillRect(15, -6, 6, 6); // square where it stands in the corner of the window
    },
    /** The symbol on the night, which covers everything. The corner is a window: it is cut out from
     *  the outside up to an arc with this radius. */
    paintWindow({ scale, x, y }: View, radius: number) {
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, canvas.width, canvas.height);
      pen.fillStyle = '#111318';
      pen.fillRect(0, 0, canvas.width, canvas.height);
      pen.setTransform(scale * ratio, 0, 0, scale * ratio, x * ratio, y * ratio);
      pen.fillStyle = '#8aa4ff';
      pen.fill(corner);
      if (radius < 112) {
        pen.save();
        pen.clip(corner);
        pen.globalCompositeOperation = 'destination-out';
        pen.fill(new Path2D(`M-400-400H400V400H-400ZM-400-400V${-78 + radius}H-59A${radius} ${radius} 0 0 0 ${-59 + radius}-78V-400Z`), 'evenodd');
        pen.restore();
      }
      pen.fillStyle = laneColour;
      pen.fill(lanes);
    },
  };
}
