import type { JsonRecord } from './types.ts';
import { metaFor, GroupType } from './types.ts';
import type { BuildInput } from './chart-space-input.ts';
import { buildSeries } from './chart-space-series.ts';

export function buildGroup(input: BuildInput, refs: JsonRecord[], axIds: number[], startIdx = 0): JsonRecord {
  const meta = metaFor(input.chartType);
  const group: JsonRecord = { chartType: meta.group };
  const ser = buildSeries(input.chartType, refs, startIdx);
  if (meta.group === GroupType.bar) {
    group.axId = [axIds[0], axIds[1]];
    group.barDir = meta.barDir;
    group.grouping = meta.grouping;
    group.gapWidth = meta.gapWidth;
    group.varyColors = false;
    group.overlap = meta.overlap;
  } else if (meta.group === GroupType.line) {
    group.axId = [axIds[0], axIds[1]];
    group.grouping = meta.grouping ?? 1;
    group.varyColors = false;
    group.smooth = false;
    group.marker = meta.marker !== null && meta.marker !== undefined && meta.marker.symbol !== 4;
  } else if (meta.group === GroupType.area) {
    group.axId = [axIds[0], axIds[1]];
    group.grouping = meta.grouping ?? 1;
    group.varyColors = false;
  } else if (meta.group === GroupType.scatter) {
    group.axId = [axIds[2], axIds[1]];
    group.scatterStyle = meta.scatterStyle ?? 2;
    group.varyColors = false;
  } else if (meta.group === GroupType.radar) {
    group.axId = [axIds[0], axIds[1]];
    group.radarStyle = meta.radarStyle ?? 1;
    group.varyColors = false;
  } else if (meta.group === GroupType.bubble) {
    group.axId = [axIds[2], axIds[1]];
    group.varyColors = false;
    group.bubbleScale = 100;
    group.sizeRepresents = 0;
  } else if (meta.group === GroupType.stock) {
    group.axId = [axIds[0], axIds[1]];
    group.hiLowLines = {};
    // OHLC families draw candle bodies: the trial adds `upDownBars` (HLC ones omit it).
    if (Number(input.chartType) === 50 || Number(input.chartType) === 52) group.upDownBars = { gapWidth: 150 };
  } else {
    group.varyColors = true;
    group.firstSliceAng = 0;
    if (meta.group === GroupType.doughnut) group.holeSize = 75;
  }
  group.ser = ser;
  return group;
}
