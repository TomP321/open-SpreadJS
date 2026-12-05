import type { DesignerApi as Designer } from '../designer-api.ts';
import { CommandNames } from '../names-generated.ts';
import {
  applySubtotalType,
  applyDimensionSubtotals,
  applyOption,
  applyLayout,
} from './option-mutations.ts';

export function executePivotLayout(
  d: Designer,
  name: string,
): boolean | undefined {
  switch (name) {
    case CommandNames.PivotTableSummarizeValuesBySum:
      return applySubtotalType(d, 8);
    case CommandNames.PivotTableSummarizeValuesByCount:
      return applySubtotalType(d, 1);
    case CommandNames.PivotTableSummarizeValuesByAverage:
      return applySubtotalType(d, 0);
    case CommandNames.PivotTableSummarizeValuesByMax:
      return applySubtotalType(d, 3);
    case CommandNames.PivotTableSummarizeValuesByMin:
      return applySubtotalType(d, 4);
    case CommandNames.PivotTableSummarizeValuesByProduct:
      return applySubtotalType(d, 5);
    case CommandNames.PivotTableSubtotalsNotShow:
      return applyDimensionSubtotals(d, false, undefined);
    case CommandNames.PivotTableSubtotalsAtBottom:
      return applyDimensionSubtotals(d, true, 2);
    case CommandNames.PivotTableSubtotalsAtTop:
      return applyDimensionSubtotals(d, true, 1);
    case CommandNames.PivotTableGrandTotalsOffRowColumn:
      return applyOption(d, 'grandTotalPosition', 0);
    case CommandNames.PivotTableGrandTotalsOnRowColumn:
      return applyOption(d, 'grandTotalPosition', 3);
    case CommandNames.PivotTableGrandTotalsOnRowOnly:
      return applyOption(d, 'grandTotalPosition', 1);
    case CommandNames.PivotTableGrandTotalsOnColumnOnly:
      return applyOption(d, 'grandTotalPosition', 2);
    case CommandNames.PivotTableReportLayoutShowInCompact:
      return applyLayout(d, 0);
    case CommandNames.PivotTableReportLayoutShowInOutline:
      return applyLayout(d, 1);
    case CommandNames.PivotTableReportLayoutShowInTabular:
      return applyLayout(d, 2);
    case CommandNames.PivotTableReportLayoutRepeatAllItemLabels:
      return applyOption(d, 'fillDownLabels', true);
    case CommandNames.PivotTableReportLayoutNotRepeatAllItemLabels:
      return applyOption(d, 'fillDownLabels', false);
    case CommandNames.PivotTableInsertBlankRows:
      return applyOption(d, 'insertBlankLineAfterEachItem', true);
    case CommandNames.PivotTableRemoveBlankRows:
      return applyOption(d, 'insertBlankLineAfterEachItem', false);
    default:
      return undefined;
  }
}
