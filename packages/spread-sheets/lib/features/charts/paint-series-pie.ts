import type { PaintContext } from './paint.ts';
import type { PaintGroup } from './paint-model.ts';
import type { Plot } from './paint-series-coordinates.ts';
import { seriesLabelStyle, seriesLabelText } from './paint-series-labels.ts';
import { formatValue } from './scale.ts';

export function drawPie(pc: PaintContext, group: PaintGroup, plot: Plot): void {
  const { ctx } = pc;
  // The trial shrinks a plain pie to ~84.8% of the annulus radius (label room).
  const radius =
    (Math.min(plot.width, plot.height) / 2) *
    (group.kind === 'pie' ? 0.848 : 1);
  // Doughnut rings shrink geometrically: ring i spans r*h^i .. r*h^(i+1)
  // where h is the hole size (measured from the trial's 3-ring doughnut).
  const hole =
    group.kind === 'doughnut'
      ? Math.max(0.1, Math.min(0.95, group.holeSize))
      : 0;
  const cx = plot.x + plot.width / 2;
  const cy = plot.y + plot.height / 2;
  const start = (-90 + group.firstSliceAng) * (Math.PI / 180);
  if (group.kind === 'pie') {
    const ser = group.series[0];
    if (!ser) return;
    const total =
      ser.values.reduce(
        (sum: number, value) => sum + Math.abs(value ?? 0),
        0,
      ) || 1;
    let angle = start;
    ser.values.forEach((value, index) => {
      const magnitude = Math.abs(value ?? 0);
      if (magnitude <= 0) return;
      const sweep = (magnitude / total) * Math.PI * 2;
      slice(
        ctx,
        cx,
        cy,
        radius,
        0,
        angle,
        angle + sweep,
        ser.pointColors[index] ?? ser.color ?? '#4472c4',
      );
      const label = seriesLabelText(
        pc,
        ser,
        group.categories[index] ?? '',
        formatValue(magnitude, ser.dLbls?.numFmt?.formatCode),
        `${Math.round((magnitude / total) * 100)}%`,
      );
      if (label) {
        const mid = angle + sweep / 2;
        const lr = radius * 0.65;
        seriesLabelStyle(pc, ser);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, cx + lr * Math.cos(mid), cy + lr * Math.sin(mid));
      }
      angle += sweep;
    });
    return;
  }
  // Doughnut: one ring per CATEGORY (outermost first); equal annulus slots,
  // the 2px white slice stroke leaves the visible gaps between bands.
  const ringN = Math.max(1, group.categories.length);
  const pitch = (radius * (1 - hole)) / ringN;
  group.categories.forEach((_, ringIndex) => {
    const outer = radius - ringIndex * pitch;
    const inner = outer - pitch;
    const total =
      group.series.reduce(
        (sum, ser) => sum + Math.abs(ser.values[ringIndex] ?? 0),
        0,
      ) || 1;
    let angle = start;
    for (const ser of group.series) {
      const magnitude = Math.abs(ser.values[ringIndex] ?? 0);
      if (magnitude <= 0) continue;
      const sweep = (magnitude / total) * Math.PI * 2;
      slice(
        ctx,
        cx,
        cy,
        outer,
        inner,
        angle,
        angle + sweep,
        ser.color ?? '#4472c4',
      );
      angle += sweep;
    }
  });
}

function slice(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  from: number,
  to: number,
  color: string,
): void {
  ctx.beginPath();
  ctx.arc(cx, cy, outer, from, to);
  if (inner > 0) ctx.arc(cx, cy, inner, to, from, true);
  else ctx.lineTo(cx, cy);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
}
