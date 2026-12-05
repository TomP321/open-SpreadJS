import type { DesignerApi as Designer } from '../designer-api.ts';
import { CommandNames } from '../names-generated.ts';
import { listPivotFormulas } from './list-formulas.ts';

export function executePivotCalculation(
  d: Designer,
  name: string,
): boolean | undefined {
  switch (name) {
    case CommandNames.PivotTableOptions:
      d.showPivotTableOptions();
      return true;
    /* TASK 77: the trial's Options dropdown entry opens the same dialog (measured identical
     * title/buttons/size — .probe/t77/run/t77-pivot-probe3.json). */
    case CommandNames.PivotTableOptionsSub:
      d.showPivotTableOptions();
      return true;
    case CommandNames.PivotTableCalculatedField:
      d.showCalculatedField();
      return true;
    case CommandNames.PivotTableCalculatedItem:
      d.showCalculatedItem();
      return true;
    case CommandNames.PivotTableSolveOrder:
      d.showCalcItemSolveOrder();
      return true;
    case CommandNames.PivotTableListFormulas:
      return listPivotFormulas(d);
    case CommandNames.PivotTableShowReportFilterPages:
      d.showReportFilterPages();
      return true;
    default:
      return undefined;
  }
}
