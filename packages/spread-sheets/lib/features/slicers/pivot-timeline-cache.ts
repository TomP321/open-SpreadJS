import type { PivotTableTimelineSlicer } from './pivot-timeline-slicer.ts';
import type { JsonRecord } from '../../serialization.ts';
import type { PivotTimelineState } from './pivot-connection-state.ts';
import { PIVOT_SLICER_CACHE_ID } from './pivot-slicer-target.ts';

export function pivotTimelineCacheJson(
  receiver: PivotTableTimelineSlicer,
  tabId: number,
): JsonRecord | null {
  // Internal view of the original receiver, keeping the private fields and prototype methods intact.
  const state = receiver as unknown as PivotTimelineState;
  const times = state.timelineData?.times ?? [];
  return {
    name: state.nameInFormula(),
    sourceName: state.columnNameValue,
    pivotCacheId: PIVOT_SLICER_CACHE_ID,
    pivotTables: state.names().map((name) => ({ tabId, name })),
    boundsStartDate: times.length ? new Date(times[0]!).toString() : null,
    boundsEndDate: times.length
      ? new Date(times[times.length - 1]!).toString()
      : null,
  };
}
