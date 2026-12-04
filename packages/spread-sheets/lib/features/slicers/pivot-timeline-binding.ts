import type { PivotTableTimelineSlicer } from './pivot-timeline-slicer.ts';
import type { Worksheet } from '../../worksheet.ts';
import type { PivotTimelineState } from './pivot-connection-state.ts';
import { PivotTimelineData } from './pivot-timeline-data.ts';
import { findPivotTarget } from './pivot-slicer-target.ts';

export function bindPivotTimeline(receiver: PivotTableTimelineSlicer, sheet: Worksheet, ptName: string, field: string): void {
  // Internal view of the original receiver, keeping the private fields and prototype methods intact.
  const state = receiver as unknown as PivotTimelineState;
    state._bindSheet(sheet);
    state.timelineData = new PivotTimelineData(
      () => state.pivots()[0] ?? findPivotTarget(state._sheet, ptName), field);
    state.columnNameValue = field;
    state.customProps.pivotTables = [ptName];
    state.customProps.captionName = field;
    state.customProps.slicerCacheName = state.nameInFormula();
    state.propsValue().dynamicMove = true;
    state.initExtent();
  }
