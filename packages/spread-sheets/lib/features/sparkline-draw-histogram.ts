import type { Record_ } from './sparkline-draw-options.ts';
import { areaOf, box, line } from './sparkline-draw-geometry.ts';
import { number, boolean, DEFAULT_SERIES } from './sparkline-draw-options.ts';
import { resolveColor } from '../colors.ts';
/** HISTOGRAMSPARKLINE: the trial bins the values; the bars show the bin counts. */
export function drawHistogram(
  ctx: CanvasRenderingContext2D,
  value: Record_,
  area: { x: number; y: number; w: number; h: number },
): void {
  // Bin entries come from the formula recorder; the painter does not validate their fields.
  const bins = (Array.isArray(value.values) ? value.values : []) as Record_[];
  if (!bins.length) return;
  const frame = areaOf(area.x, area.y, area.w, area.h, 1);
  const counts = bins.map((bin) => number(bin.value));
  const max = Math.max(1, ...counts);
  const continuous = boolean(value.continuous, true);
  const barColor = value.barColor ? String(value.barColor) : DEFAULT_SERIES;
  const edgeColor = value.edgeColor ? String(value.edgeColor) : '#C0C0C0';
  const width = frame.w / bins.length;
  bins.forEach((bin, index) => {
    const height = Math.max(1, (counts[index]! / max) * frame.h);
    const x = frame.x + index * width;
    box(
      ctx,
      x,
      frame.y + frame.h - height,
      continuous ? width : width - 1,
      height,
      barColor,
    );
    if (continuous)
      line(
        ctx,
        x,
        frame.y + frame.h - height,
        x,
        frame.y + frame.h,
        edgeColor,
        1,
      );
  });
  if (boolean(value.paintLabel)) {
    ctx.fillStyle = resolveColor(
      value.labelColor ? String(value.labelColor) : '#000000',
    );
    const style = String(value.labelFontStyle ?? '9px');
    ctx.font = /\d+(\.\d+)?px/.test(style)
      ? style.replace(/(\d+(\.\d+)?)px/, '$1px') + ' Calibri, Arial, sans-serif'
      : `9px ${style}, Calibri, Arial, sans-serif`;
    ctx.textAlign = 'center';
    bins.forEach((bin, index) =>
      ctx.fillText(
        String(bin.axis ?? ''),
        frame.x + (index + 0.5) * width,
        frame.y + frame.h - 2,
      ),
    );
  }
}
