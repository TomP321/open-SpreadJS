/**
 * Trendline and error-bar painting (TASK 92) on the chart canvas. Both read the
 * raw chartSpace entries carried on each `PaintSeries` and draw them with our
 * own vector art; all geometry follows the series glyphs in `paint-series.ts`
 * so a trendline runs through its bars/markers and an error bar is centred on
 * each point.
 */

import type { PaintContext } from './paint.ts';
import type { PaintGroup } from './paint-model.ts';
import { drawErrorBars } from './paint-error-bars.ts';
import { drawTrendlines } from './paint-trendline.ts';

/**
 * Draw all trendlines and error bars of a group (called after the series glyphs
 * so the decorations sit on top). Supported on column/bar/line/area/scatter.
 */
export function drawSeriesDecorations(
  pc: PaintContext,
  group: PaintGroup,
): void {
  if (
    group.kind !== 'bar' &&
    group.kind !== 'line' &&
    group.kind !== 'area' &&
    group.kind !== 'scatter' &&
    group.kind !== 'bubble'
  )
    return;
  group.series.forEach((ser, index) => {
    drawErrorBars(pc, group, ser, index);
    drawTrendlines(pc, group, ser);
  });
}

export { dashArray } from './paint-decoration-dash.ts';
