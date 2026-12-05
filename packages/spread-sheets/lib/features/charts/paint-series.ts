/**
 * Series glyph painting (bars, lines, markers, areas, scatter points, pie and
 * doughnut slices, data labels) on the chart canvas.
 */

import type { PaintContext } from './paint.ts';
import type { PaintGroup } from './paint-model.ts';
import { drawBars } from './paint-series-bars.ts';
import { drawLines } from './paint-series-lines.ts';
import { drawScatter } from './paint-series-scatter.ts';
import { drawBubble } from './paint-series-bubble.ts';
import { drawRadar } from './paint-series-radar.ts';
import { drawStock } from './paint-series-stock.ts';
import { drawPie } from './paint-series-pie.ts';
import { drawSeriesDecorations } from './paint-decorations.ts';

export function drawGroup(pc: PaintContext, group: PaintGroup): void {
  const plot = pc.layout.plot;
  switch (group.kind) {
    case 'bar':
      drawBars(pc, group, plot);
      break;
    case 'line':
    case 'area':
      drawLines(pc, group, plot);
      break;
    case 'scatter':
      drawScatter(pc, group, plot);
      break;
    case 'bubble':
      drawBubble(pc, group, plot);
      break;
    case 'radar':
      drawRadar(pc, group, plot);
      break;
    case 'stock':
      drawStock(pc, group, plot);
      break;
    case 'pie':
    case 'doughnut':
      drawPie(pc, group, plot);
      break;
  }
  // TASK 92: trendlines + error bars sit on top of the series glyphs.
  drawSeriesDecorations(pc, group);
}

export { drawMarker } from './paint-series-marker.ts';
