import type { PaintContext } from './paint.ts';
import type { PaintGroup } from './paint-model.ts';
import { valueX, valueY } from './paint-series-coordinates.ts';
import type { Plot } from './paint-series-coordinates.ts';
import { drawBarLabel, seriesLabelText } from './paint-series-labels.ts';
import { formatValue } from './scale.ts';

export function drawBars(
  pc: PaintContext,
  group: PaintGroup,
  plot: Plot,
): void {
  const { ctx } = pc;
  const count = Math.max(1, group.categories.length);
  const seriesN = group.series.length;
  const slot = (group.horizontal ? plot.height : plot.width) / count;
  // Trial bar sizing (TASK 54 `.probe/t54/measure-bars2.mjs`, sub-pixel edges of the painted
  // clusters; `gapWidth`/`overlap` read back through the public getters): the CATEGORY GAP is
  // `gapWidth% of the cluster width divided by the number of series`, not of one bar. Solving
  // `slot = cluster + gapWidth * cluster / seriesN` and `cluster = barW * (1 + (n-1)*(1-overlap))`
  // gives the exact trial values (measured, 3 series / 3 categories / gap 182 / overlap -27:
  // cluster 124.89 -> bar 21.96 step 27.85; 2 series: 28.81 / 36.56; 1 series: 44.29, and the
  // gap 150 / 50 cases `slot / (1 + gapWidth)` for a single series).
  const pitch = 1 - group.overlap;
  const cluster = group.stacked
    ? slot / (1 + group.gapWidth)
    : (slot * seriesN) / (seriesN + group.gapWidth);
  const barW = group.stacked ? cluster : cluster / (1 + (seriesN - 1) * pitch);
  // Horizontal bars pack series touching (step == barW); columns spread by overlap.
  const step = group.stacked || group.horizontal ? barW : barW * pitch;
  const groupSpan = group.stacked ? barW : barW + (seriesN - 1) * step;
  const totals = group.categories.map((_, index) =>
    group.series.reduce(
      (sum, ser) => sum + Math.abs(ser.values[index] ?? 0),
      0,
    ),
  );
  const stacks = new Array<number>(count).fill(0);
  for (const ser of group.series) {
    ser.values.forEach((rawValue, index) => {
      if (rawValue === null) return;
      let from = 0;
      let to = 0;
      if (group.percent) {
        const base = totals[index] || 1;
        from = (stacks[index] / base) * 100;
        stacks[index] += Math.abs(rawValue);
        to = (stacks[index] / base) * 100;
      } else if (group.stacked) {
        from = stacks[index];
        stacks[index] += rawValue;
        to = stacks[index];
      } else {
        from = 0;
        to = rawValue;
      }
      const color = ser.color ?? '#4472c4';
      ctx.fillStyle = color;
      // Horizontal bar charts stack the series top-to-bottom in reverse
      // creation order (the trial puts the first series closest to the labels).
      const si = group.horizontal
        ? group.series.length - 1 - group.series.indexOf(ser)
        : group.series.indexOf(ser);
      if (group.horizontal) {
        const slotCenter = plot.y + slot * (count - 1 - index) + slot / 2;
        const y0 = slotCenter - groupSpan / 2 + (group.stacked ? 0 : step * si);
        const a = valueX(pc, Math.min(from, to));
        const b = valueX(pc, Math.max(from, to));
        ctx.fillRect(a, y0, Math.max(1, b - a), Math.max(1, barW));
        const text = seriesLabelText(
          pc,
          ser,
          group.categories[index] ?? '',
          formatValue(to, ser.dLbls?.numFmt?.formatCode),
        );
        if (text)
          drawBarLabel(
            pc,
            ser,
            group.categories[index] ?? '',
            text,
            { x: a, y: y0, w: Math.max(1, b - a), h: barW },
            true,
          );
      } else {
        const slotCenter = plot.x + slot * index + slot / 2;
        const x0 = slotCenter - groupSpan / 2 + (group.stacked ? 0 : step * si);
        const yTop = valueY(pc, Math.max(from, to));
        const yBottom = valueY(pc, Math.min(from, to));
        ctx.fillRect(x0, yTop, Math.max(1, barW), Math.max(1, yBottom - yTop));
        const text = seriesLabelText(
          pc,
          ser,
          group.categories[index] ?? '',
          formatValue(to, ser.dLbls?.numFmt?.formatCode),
        );
        if (text)
          drawBarLabel(
            pc,
            ser,
            group.categories[index] ?? '',
            text,
            { x: x0, y: yTop, w: barW, h: Math.max(1, yBottom - yTop) },
            false,
          );
      }
    });
  }
}
