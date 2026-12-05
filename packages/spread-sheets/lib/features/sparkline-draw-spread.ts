import type { Record_ } from './sparkline-draw-options.ts';
import {
  number,
  optional,
  schemeColors,
  boolean,
} from './sparkline-draw-options.ts';
import { areaOf, ratio, line } from './sparkline-draw-geometry.ts';
/** SPREADSPARKLINE: one mark per distinct value, tall by how often it occurs. */
export function drawSpread(
  ctx: CanvasRenderingContext2D,
  value: Record_,
  area: { x: number; y: number; w: number; h: number },
): void {
  // The recorder emits key/count pairs; leave the existing array-only check unchanged.
  const entries = (
    Array.isArray(value.spreadData) ? value.spreadData : []
  ) as Record_[];
  if (!entries.length) return;
  const keys = entries.map((entry) => number(entry.key));
  const counts = entries.map((entry) => number(entry.value, 1));
  const min = optional(value.scaleStart) ?? Math.min(...keys);
  const max = optional(value.scaleEnd) ?? Math.max(...keys);
  const top = Math.max(1, ...counts);
  const ink = schemeColors(value.colorScheme)[0] ?? '#595959';
  const frame = areaOf(area.x, area.y, area.w, area.h);
  const at = (key: number) =>
    frame.x + ratio(key, min, max === min ? min + 1 : max) * frame.w;
  keys.forEach((key, index) => {
    const x = at(key);
    const height = Math.max(1, (counts[index]! / top) * frame.h * 0.9);
    line(ctx, x, frame.y + frame.h - height, x, frame.y + frame.h, ink, 2);
  });
  if (boolean(value.showAverage)) {
    const total = keys.reduce(
      (sum, key, index) => sum + key * counts[index]!,
      0,
    );
    const weight = counts.reduce((sum, count) => sum + count, 0) || 1;
    const average = total / weight;
    const y =
      frame.y +
      frame.h -
      ratio(average, Math.min(...counts), Math.max(...counts)) * frame.h;
    line(ctx, frame.x, y, frame.x + frame.w, y, ink, 1);
  }
  void frame;
}
