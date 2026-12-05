import type { PaintContext } from './paint.ts';
import type { PaintGroup } from './paint-model.ts';
import { zeroY } from './paint-series-coordinates.ts';
import type { Plot } from './paint-series-coordinates.ts';
import { drawMarker } from './paint-series-marker.ts';
import { drawPointLabel, seriesLabelText } from './paint-series-labels.ts';
import { formatValue } from './scale.ts';

function lineX(
  pc: PaintContext,
  index: number,
  count: number,
  kind: string,
  secondary = false,
): number {
  if (kind === 'line') {
    const p = secondary ? pc.layout.plot : pc.layout.plotLine;
    return p.x + (count > 0 ? (p.width * (index + 0.5)) / count : p.width / 2);
  }
  const { plot } = pc.layout;
  return (
    plot.x + (count > 1 ? (plot.width * index) / (count - 1) : plot.width / 2)
  );
}

export function drawLines(
  pc: PaintContext,
  group: PaintGroup,
  plot: Plot,
): void {
  const { ctx } = pc;
  void plot;
  // Secondary-axis lines sit on the (non-widened) bar bands and use the
  // secondary value scale.
  const secondary =
    group.axisGroup !== 0 && pc.model.secondaryScale !== undefined;
  const band = secondary ? pc.layout.plot : pc.layout.plotLine;
  const scale = secondary ? pc.model.secondaryScale! : pc.model.scale;
  const yOf = (v: number) =>
    band.y + band.height * (1 - (v - scale.min) / (scale.max - scale.min));
  const stacks = new Array<number>(Math.max(1, group.categories.length)).fill(
    0,
  );
  // 100%-stacked lines/areas normalise every category column to 100 the same
  // way the bars do: cumulative sum of |value| over the per-category |total|.
  const totals = new Array<number>(Math.max(1, group.categories.length)).fill(
    0,
  );
  if (group.percent) {
    for (const ser of group.series)
      ser.values.forEach((v, i) => {
        totals[i] += Math.abs(v ?? 0);
      });
  }
  for (const ser of group.series) {
    const count = ser.values.length;
    const points: { x: number; y: number; prevY: number; value: number }[] = [];
    ser.values.forEach((value, index) => {
      if (value === null) return;
      let stackedValue: number;
      let prevValue: number;
      if (group.percent) {
        const base = totals[index] || 1;
        prevValue = (stacks[index] / base) * 100;
        stacks[index] += Math.abs(value);
        stackedValue = (stacks[index] / base) * 100;
      } else if (group.stacked) {
        prevValue = stacks[index];
        stackedValue = stacks[index] += value;
      } else {
        prevValue = 0;
        stackedValue = value;
      }
      points.push({
        x: lineX(pc, index, count, group.kind, secondary),
        y: yOf(stackedValue),
        prevY: group.stacked || group.percent ? yOf(prevValue) : zeroY(pc),
        value,
      });
    });
    if (!points.length) continue;
    if (group.kind === 'area') {
      // Stacked areas fill the band between the previous and the new stack
      // level; plain areas fill down to zero (unchanged behaviour).
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].prevY);
      for (const point of points) ctx.lineTo(point.x, point.y);
      for (let i = points.length - 1; i >= 0; i--)
        ctx.lineTo(points[i].x, points[i].prevY);
      ctx.closePath();
      ctx.fillStyle = ser.color ?? '#4472c4';
      ctx.fill();
    }
    ctx.strokeStyle = ser.color ?? '#4472c4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    points.forEach((point, index) =>
      index === 0 ? ctx.moveTo(point.x, point.y) : ctx.lineTo(point.x, point.y),
    );
    ctx.stroke();
    if (ser.marker) {
      for (const point of points)
        drawMarker(
          ctx,
          point.x,
          point.y,
          ser.marker.shape,
          ser.marker.size,
          ser.marker.fill ?? ser.color ?? '#4472c4',
        );
    }
    if (ser.dLbls) {
      points.forEach((point, index) => {
        const text = seriesLabelText(
          pc,
          ser,
          group.categories[index] ?? '',
          formatValue(point.value, ser.dLbls?.numFmt?.formatCode),
        );
        if (text)
          drawPointLabel(
            pc,
            ser,
            group.categories[index] ?? '',
            text,
            point.x,
            point.y,
          );
      });
    }
  }
}
