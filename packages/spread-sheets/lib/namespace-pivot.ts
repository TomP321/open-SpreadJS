import { GC as Enums } from './generated/enums.ts';
import { asRecord } from './object-access.ts';
import {
  PivotTable,
  PivotTableStyle,
  PivotTableTheme,
  PivotTableThemes,
  CustomPivotTableThemeManager,
  PivotTableViewManager,
  PivotPanel,
} from './pivot/index.ts';
import {
  PivotTableItemSlicer,
  PivotTableTimelineSlicer,
} from './features/slicers/pivot-slicer.ts';

/** `GC.Spread.Pivot`: shared enums plus the pivot classes (trial namespace). */
export const PivotNamespace: Record<string, unknown> = {
  ...Enums.Pivot,
  ...Enums.Spread.Pivot,
  PivotTable,
  PivotTableStyle,
  PivotTableTheme,
  PivotTableThemes,
  CustomPivotTableThemeManager,
  PivotPanel,
  PivotTableItemSlicer,
  PivotTableTimelineSlicer,
};
// The declared `GC.Spread.Pivot.PivotTable.PivotTableViewManager` (views, TASK 42).
asRecord(PivotTable).PivotTableViewManager = PivotTableViewManager;
