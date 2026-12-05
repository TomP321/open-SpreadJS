import { asRecord } from '../object-access.ts';
import type { BoundPlot } from './binding.ts';
import type { Rect, PlotStyle } from './paint-types.ts';
import { colorAt } from './polar-layout.ts';
import { paintLegend } from './paint-legend.ts';

export function paintPie(
  ctx: CanvasRenderingContext2D,
  bound: BoundPlot,
  area: Rect,
  palette: string[],
  style: PlotStyle,
  cx: number,
  cy: number,
  outerR: number,
  legend: string[],
  reserve: number,
  type: string,
  config: NonNullable<BoundPlot['plot']['config']>,
  seriesSlices: Array<{ value: number; name: string; color: string }>,
): void {
  // Trial: slices follow the value series (not categories); a single value
  // series paints ONE slice for the whole circle and the legend lists the
  // first colour key only.
  const slices: Array<{ value: number; color: string }> = [];
  const sliceNames: string[] = [];
  if (bound.series.length > 1) {
    for (const s of seriesSlices) {
      slices.push({ value: s.value, color: s.color });
      sliceNames.push(s.name);
    }
  } else {
    const first = bound.series[0];
    const ci = first?.pointColorIndices?.[0] ?? 0;
    slices.push({
      value: Math.max(
        0,
        first?.points.reduce((acc, p) => acc + p.value, 0) ?? 0,
      ),
      color: colorAt(palette, ci),
    });
    sliceNames.push(bound.legend[ci] ?? '');
  }
  const inner = /donut/i.test(type)
    ? Number(config.innerRadius ?? 0.59) * outerR
    : 0;
  let start = ((Number(config.startAngle) || 0) - 90) * (Math.PI / 180);
  const sweep =
    Math.PI *
    2 *
    (Math.min(360, Math.max(1, Number(config.sweep) || 360)) / 360);
  const sliceTotal = slices.reduce((acc, s) => acc + s.value, 0) || 1;
  const drawn: Array<{ mid: number; color: string; text: string }> = [];
  for (const slice of slices) {
    const angle = (slice.value / sliceTotal) * sweep;
    ctx.fillStyle = slice.color;
    ctx.beginPath();
    if (inner > 0) {
      ctx.arc(cx, cy, outerR, start, start + angle);
      ctx.arc(cx, cy, inner, start + angle, start, true);
    } else {
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outerR, start, start + angle);
    }
    ctx.closePath();
    ctx.fill();
    drawn.push({
      mid: start + angle / 2,
      color: slice.color,
      text: `${+((slice.value / sliceTotal) * 100).toFixed(2)}%`,
    });
    start += angle;
  }
  // Blank/default pie stamps `encodings.text = []` => percentage labels
  // with coloured leader lines (measured on the blank-pie crop: text sits
  // at radius+18 horizontally but only +3 vertically, leader r+2..r+14).
  if (Array.isArray(asRecord(bound.plot.encodings)?.text) && legend.length) {
    ctx.font = style.labelFont;
    ctx.textBaseline = 'middle';
    for (const d of drawn) {
      const cos = Math.cos(d.mid),
        sin = Math.sin(d.mid);
      ctx.strokeStyle = d.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx + cos * (outerR + 2), cy + sin * (outerR + 2));
      ctx.lineTo(cx + cos * (outerR + 14), cy + sin * (outerR + 14));
      ctx.stroke();
      ctx.fillStyle = style.labelColor;
      ctx.textAlign = cos >= 0 ? 'left' : 'right';
      ctx.fillText(
        d.text,
        cx + cos * (outerR + 18) + (cos >= 0 ? 2 : -2),
        cy + sin * (outerR + 3),
      );
    }
  }
  if (legend.length)
    paintLegend(
      ctx,
      legend,
      {
        x: area.x + area.width - reserve,
        y: cy - outerR,
        width: reserve,
        height: outerR * 2,
      },
      palette,
      style,
    );
  void sliceNames;
}
