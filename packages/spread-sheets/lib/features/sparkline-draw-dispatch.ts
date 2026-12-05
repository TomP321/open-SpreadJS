import type { Record_ } from './sparkline-draw-options.ts';
import { drawScatter } from './sparkline-draw-scatter.ts';
import { drawBullet } from './sparkline-draw-bullet.ts';
import { drawSpread } from './sparkline-draw-spread.ts';
import { drawStacked } from './sparkline-draw-stacked.ts';
import { drawVari, drawLollipop } from './sparkline-draw-variance.ts';
import { drawBoxPlot } from './sparkline-draw-boxplot.ts';
import { drawCascade } from './sparkline-draw-cascade.ts';
import { drawPareto } from './sparkline-draw-pareto.ts';
import { drawMonth, drawYear } from './sparkline-draw-calendar.ts';
import { drawProgress } from './sparkline-draw-progress.ts';
import { drawGauge } from './sparkline-draw-gauge.ts';
import { drawHistogram } from './sparkline-draw-histogram.ts';
import {
  drawRangeBlock,
  rangeBlockAmounts,
} from './sparkline-draw-rangeblock.ts';
/**
 * Dispatch of the advanced formula sparklines to their own renderer.
 * `sheet` lets RANGEBLOCKSPARKLINE evaluate its data expression.
 */
export function drawSparklineRecord(
  ctx: CanvasRenderingContext2D,
  name: string,
  value: Record_,
  x: number,
  y: number,
  w: number,
  h: number,
  sheet?: unknown,
): boolean {
  const area = {
    x: x + 2,
    y: y + 2,
    w: Math.max(1, w - 5),
    h: Math.max(1, h - 5),
  };
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w - 1, h - 1);
  ctx.clip();
  switch (name) {
    case 'SCATTERSPARKLINE':
      drawScatter(ctx, value, area);
      break;
    case 'BULLETSPARKLINE':
      drawBullet(ctx, value, area);
      break;
    case 'SPREADSPARKLINE':
      drawSpread(ctx, value, area);
      break;
    case 'STACKEDSPARKLINE':
      drawStacked(ctx, value, area);
      break;
    case 'VARISPARKLINE':
      drawVari(ctx, value, area);
      break;
    case 'LOLLIPOPVARISPARKLINE':
      drawLollipop(ctx, value, area);
      break;
    case 'BOXPLOTSPARKLINE':
      drawBoxPlot(ctx, value, area);
      break;
    case 'CASCADESPARKLINE':
      drawCascade(ctx, value, area);
      break;
    case 'PARETOSPARKLINE':
      drawPareto(ctx, value, area);
      break;
    case 'MONTHSPARKLINE':
      drawMonth(ctx, value, area);
      break;
    case 'YEARSPARKLINE':
      drawYear(ctx, value, area);
      break;
    case 'PROGRESSSPARKLINE':
      drawProgress(ctx, value, area);
      break;
    case 'GAUGEKPISPARKLINE':
      drawGauge(ctx, value, area);
      break;
    case 'HISTOGRAMSPARKLINE':
      drawHistogram(ctx, value, area);
      break;
    case 'RANGEBLOCKSPARKLINE':
      drawRangeBlock(ctx, value, area, rangeBlockAmounts(value, sheet));
      break;
    default:
      ctx.restore();
      return false;
  }
  ctx.restore();
  return true;
}
