import type { PaintContext } from './paint.ts';
import type { PaintGroup } from './paint-model.ts';
import { valueY } from './paint-series-coordinates.ts';
import type { Plot } from './paint-series-coordinates.ts';
import type { JsonRecord } from './types.ts';

export function drawBubble(
  pc: PaintContext,
  group: PaintGroup,
  plot: Plot,
): void {
  const { ctx } = pc;
  const scale = pc.model.xScale;
  // Trial (bubbleScale 100): the largest bubble's diameter is 30% of the plot
  // height; others scale with sqrt(size / global max size).
  const max =
    pc.model.bubbleMax && pc.model.bubbleMax > 0 ? pc.model.bubbleMax : 1;
  const bubbleGroup = (pc.chart._space.chart.plotArea?.chartGroups ?? []).find(
    (g: JsonRecord) => Number(g.chartType) === 3,
  );
  const dMax =
    0.3 * plot.height * (Number(bubbleGroup?.bubbleScale ?? 100) / 100);
  for (const ser of group.series) {
    const xValues = ser.valuesFallbackX ?? ser.values;
    ctx.fillStyle = ser.color ?? '#4472c4';
    ser.values.forEach((value, index) => {
      if (value === null) return;
      const x =
        scale.max > scale.min
          ? plot.x +
            (plot.width * ((xValues[index] ?? value) - scale.min)) /
              (scale.max - scale.min)
          : plot.x;
      const size = ser.sizes?.[index] ?? 1;
      const r = Math.max(
        0.5,
        (dMax / 2) * Math.sqrt(Math.max(0, Number(size)) / max),
      );
      ctx.beginPath();
      ctx.arc(x, valueY(pc, value), r, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}
