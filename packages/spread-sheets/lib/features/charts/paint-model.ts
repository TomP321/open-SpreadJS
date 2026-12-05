/**
 * Builds the paintable view of a chart: reads the chartSpace model plus the
 * live cell values (series names, categories, values, colours) on every
 * paint so cell edits update the chart immediately.
 */
import type { Worksheet } from '../../worksheet.ts';
import type { JsonRecord } from './types.ts';
import type { ChartLike } from './series.ts';
import { groupsOf } from './series.ts';
import type { PaintModel } from './paint-model-types.ts';
import type { PaintModelState } from './paint-model-state.ts';
import { collectPaintGroup } from './paint-model-group.ts';
import { finishPaintModel } from './paint-model-scale.ts';

export type {
  PaintSeries,
  PaintGroup,
  PaintModel,
} from './paint-model-types.ts';

/** Unique chartGroups of the chartSpace, in serialised order. */
function flattenSeriesUnique(chart: ChartLike): { group: JsonRecord }[] {
  return groupsOf(chart).map((group) => ({ group }));
}

/** Collect live data for painting. */
export function buildPaintModel(
  chart: ChartLike,
  sheet: Worksheet,
): PaintModel {
  const space = chart._space;
  const blanksAs = Number(space.chart.dispBlanksAs ?? 1);
  const state: PaintModelState = {
    model: [],
    dataMin: 0,
    dataMax: Number.NaN,
    xMin: 0,
    xMax: Number.NaN,
    primaryValueAxis: {},
    primaryPercent: false,
    primaryAreaStacked: false,
    secMin: 0,
    secMax: Number.NaN,
    primaryCategoryAxis: {},
    scatter: false,
    radar: false,
    secondaryStockSeen: false,
    bubbleMax: Number.NaN,
  };
  for (const { group } of flattenSeriesUnique(chart)) {
    collectPaintGroup(chart, sheet, space, group, blanksAs, state);
  }
  return finishPaintModel(space, state);
}
