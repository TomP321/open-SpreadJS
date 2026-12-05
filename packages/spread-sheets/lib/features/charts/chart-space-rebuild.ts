import type { Worksheet } from '../../worksheet.ts';
import type { JsonRecord } from './types.ts';
import type { BuildInput } from './chart-space-input.ts';
import { parseRanges } from './refs.ts';
import { rebuildDataRefs } from './data-charts.ts';
import { GroupType } from './types.ts';
import { groupPublicType } from './series.ts';
import { bubbleRefsFor } from './chart-space-bubble-refs.ts';
import { refsFor } from './chart-space-refs.ts';
import { buildSeries } from './chart-space-series.ts';

/** Rebuilds all series references for the given range/orientation. */
export function rebuildRefs(
  space: JsonRecord,
  input: BuildInput,
  withStyle = true,
  sheet?: Worksheet,
): void {
  const rect = parseRanges(input.dataRange)[0];
  if (!rect) return;
  if (space.chart.plotArea.plotAreaRegion) {
    rebuildDataRefs(
      space,
      { ...input, colorSchemeList: space.colorScheme?.[1] },
      sheet,
    );
    return;
  }
  const group = space.chart.plotArea.chartGroups[0];
  if (!group) return;
  const bubble = Number(group.chartType) === GroupType.bubble;
  const refs = bubble
    ? bubbleRefsFor(rect, input.sheetName, input.orientation)
    : refsFor(
        rect,
        input.sheetName,
        input.orientation,
        sheet,
        input.explicitOrientation,
      );
  group.ser = buildSeries(groupPublicType(group), refs, 0, withStyle);
}
