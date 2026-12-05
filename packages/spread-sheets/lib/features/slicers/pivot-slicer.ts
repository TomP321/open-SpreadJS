/**
 * Pivot-bound slicers (TASK 42 item 4): `PivotTableItemSlicer` and
 * `PivotTableTimelineSlicer`, created through `worksheet.slicers.add(...)`
 * with a `SlicerType.pivotTable` / `pivotTimeline`. The item slicer reuses
 * the table slicer's canvas list; the timeline paints its own block bar.
 * Selections are pushed into every connected pivot table, which filters the
 * source rows and re-lays-out its area — like the trial.
 */
import { ownMembers } from '../../not-implemented.ts';
import { PivotTableItemSlicer } from './pivot-item-slicer.ts';
import { PivotTableTimelineSlicer } from './pivot-timeline-slicer.ts';

// TASK 102: the official contract declares the floating-object anchor surface and the slicer
// options on the pivot-bound classes themselves; install them as own members of each class
// prototype so the declared surface is real on `PivotTableItemSlicer`/`PivotTableTimelineSlicer`.
ownMembers(
  PivotTableItemSlicer,
  'allowMove',
  'allowResize',
  'captionName',
  'columnCount',
  'connectPivotTable',
  'disableResizingAndMoving',
  'disconnectPivotTable',
  'dynamicMove',
  'dynamicSize',
  'endColumn',
  'endColumnOffset',
  'endRow',
  'endRowOffset',
  'getAllConnectedPivotTables',
  'getAllPivotTables',
  'getConnectedPivotTableNameList',
  'getStyleName',
  'height',
  'isConnectedPivotTable',
  'isLocked',
  'isSelected',
  'isVisible',
  'itemHeight',
  'multiSelect',
  'name',
  'position',
  'sheet',
  'showHeader',
  'showNoDataItems',
  'showNoDataItemsInLast',
  'sortState',
  'startColumn',
  'startColumnOffset',
  'startRow',
  'startRowOffset',
  'style',
  'visuallyNoDataItems',
  'width',
  'x',
  'y',
);

ownMembers(
  PivotTableTimelineSlicer,
  'allowMove',
  'allowResize',
  'captionName',
  'connectPivotTable',
  'disableResizingAndMoving',
  'disconnectPivotTable',
  'dynamicMove',
  'dynamicSize',
  'endColumn',
  'endColumnOffset',
  'endRow',
  'endRowOffset',
  'getAllConnectedPivotTables',
  'getAllPivotTables',
  'getConnectedPivotTableNameList',
  'getStyleName',
  'height',
  'isConnectedPivotTable',
  'isLocked',
  'isSelected',
  'isVisible',
  'name',
  'position',
  'sheet',
  'showHeader',
  'startColumn',
  'startColumnOffset',
  'startRow',
  'startRowOffset',
  'width',
  'x',
  'y',
);
export { PIVOT_SLICER_CACHE_ID } from './pivot-slicer-target.ts';
export type { PivotSlicerTarget } from './pivot-slicer-target.ts';
export { findPivotTarget } from './pivot-slicer-target.ts';
export { PivotSlicerData } from './pivot-item-data.ts';
export { PivotTimelineData } from './pivot-timeline-data.ts';
export { PivotTableItemSlicer } from './pivot-item-slicer.ts';
export { PivotTableTimelineSlicer } from './pivot-timeline-slicer.ts';
