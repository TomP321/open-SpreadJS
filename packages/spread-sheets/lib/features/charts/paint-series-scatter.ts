import type { PaintContext } from './paint.ts';
import type { PaintGroup } from './paint-model.ts';
import { valueY } from './paint-series-coordinates.ts';
import type { Plot } from './paint-series-coordinates.ts';
import { strokeSeriesPath } from './paint-series-path.ts';
import { drawMarker } from './paint-series-marker.ts';
import { drawPointLabel, seriesLabelText } from './paint-series-labels.ts';
import { formatValue } from './scale.ts';

export function drawScatter(
  pc: PaintContext,
  group: PaintGroup,
  plot: Plot,
): void {
  const { ctx } = pc;
  void group;
  const scale = pc.model.xScale;
  for (const ser of group.series) {
    const xValues = ser.valuesFallbackX ?? ser.values;
    const points: { x: number; y: number; value: number }[] = [];
    ser.values.forEach((value, index) => {
      if (value === null) return;
      const x =
        scale.max > scale.min
          ? plot.x +
            (plot.width * ((xValues[index] ?? value) - scale.min)) /
              (scale.max - scale.min)
          : plot.x;
      points.push({ x, y: valueY(pc, value), value });
    });
    // Line-drawing scatter variants keep the series connector (trial `ln`
    // without `noFill`); plain xyScatter and the NoMarkers types differ only
    // in the marker.
    if (ser.hasLine && points.length > 1) {
      ctx.strokeStyle = ser.color ?? '#4472c4';
      ctx.lineWidth = 2;
      strokeSeriesPath(
        ctx,
        points.map((p) => ({ x: p.x, y: p.y })),
        !!ser.smooth,
      );
    }
    if (ser.marker)
      for (const point of points)
        drawMarker(
          ctx,
          point.x,
          point.y,
          ser.marker.shape,
          ser.marker.size,
          ser.marker.fill ?? ser.color ?? '#4472c4',
        );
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
