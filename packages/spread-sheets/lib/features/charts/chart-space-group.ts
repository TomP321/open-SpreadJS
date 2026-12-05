import type { JsonRecord } from './types.ts';
import { metaFor, GroupType } from './types.ts';
import type { BuildInput } from './chart-space-input.ts';
import { buildSeries } from './chart-space-series.ts';

export function buildGroup(
  input: BuildInput,
  refs: JsonRecord[],
  axIds: number[],
  startIdx = 0,
): JsonRecord {
  const meta = metaFor(input.chartType);
  const group: JsonRecord = { chartType: meta.group };
  const ser = buildSeries(input.chartType, refs, startIdx);
  switch (meta.group) {
    case GroupType.bar:
      group.axId = [axIds[0], axIds[1]];
      group.barDir = meta.barDir;
      group.grouping = meta.grouping;
      group.gapWidth = meta.gapWidth;
      group.varyColors = false;
      group.overlap = meta.overlap;
      break;
    case GroupType.line:
      group.axId = [axIds[0], axIds[1]];
      group.grouping = meta.grouping ?? 1;
      group.varyColors = false;
      group.smooth = false;
      group.marker =
        meta.marker !== null &&
        meta.marker !== undefined &&
        meta.marker.symbol !== 4;
      break;
    case GroupType.area:
      group.axId = [axIds[0], axIds[1]];
      group.grouping = meta.grouping ?? 1;
      group.varyColors = false;
      break;
    case GroupType.scatter:
      group.axId = [axIds[2], axIds[1]];
      group.scatterStyle = meta.scatterStyle ?? 2;
      group.varyColors = false;
      break;
    case GroupType.radar:
      group.axId = [axIds[0], axIds[1]];
      group.radarStyle = meta.radarStyle ?? 1;
      group.varyColors = false;
      break;
    case GroupType.bubble:
      group.axId = [axIds[2], axIds[1]];
      group.varyColors = false;
      group.bubbleScale = 100;
      group.sizeRepresents = 0;
      break;
    case GroupType.stock:
      group.axId = [axIds[0], axIds[1]];
      group.hiLowLines = {};
      // OHLC families draw candle bodies: the trial adds `upDownBars` (HLC ones omit it).
      if (Number(input.chartType) === 50 || Number(input.chartType) === 52)
        group.upDownBars = { gapWidth: 150 };
      break;
    default:
      group.varyColors = true;
      group.firstSliceAng = 0;
      if (meta.group === GroupType.doughnut) group.holeSize = 75;
  }
  group.ser = ser;
  return group;
}
