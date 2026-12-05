import type { DesignerApi as Designer } from '../designer-api.ts';
import { CommandNames } from '../names-generated.ts';
import { activePivot, pivotPanelTable } from './active-pivot.ts';
import { setDockPane } from '../dock-panes.ts';
import { pivotCommandView, withPivot } from './pivot-mutation.ts';

export function executePivotLifecycle(
  d: Designer,
  name: string,
  value: unknown,
): boolean | undefined {
  switch (name) {
    case CommandNames.InsertPivotTable:
      d.showInsertPivotTable();
      return true;
    case CommandNames.InsertPivotTableFromDataTable:
      /* TASK 135 battery: the official does nothing on a bare execute (no dialog);
       * the ribbon menu item (no value argument) still opens Create PivotTable. */
      if (value !== undefined) return true;
      d.showInsertPivotTable();
      return true;
    case CommandNames.PivotTableFieldList: {
      /* TASK 77 trial rule (probes t77-manualclose/t77-reopen): with no active pivot while the
       * panel is closed the execution is a no-op AND counts as a manual close — the panel stops
       * following the selection. A toggle on an active pivot opens (re-arming the follow) or
       * closes (disarming) the panel. */
      if (!d._pivotFieldListOpen && !activePivot(d)) {
        d._pivotFieldListFollow = false;
        return true;
      }
      setDockPane(d, 'pivot', !d._pivotFieldListOpen);
      d._pivotFieldListFollow = d._pivotFieldListOpen;
      if (d._pivotFieldListOpen) {
        d._pivotFieldListMounted = true;
        d._pivotFieldListName =
          pivotPanelTable(d)?.name() ?? activePivot(d)?.name() ?? null;
      } else {
        d._pivotFieldListName = null;
      }
      d.invalidate();
      return true;
    }
    case CommandNames.PivotTableRefresh:
    case CommandNames.PivotTableRibbonRefresh:
      return withPivot(d, (pivot) => pivot.refresh());
    case CommandNames.PivotTableChangeDataSource:
      d.showChangeDataSource();
      return true;
    case CommandNames.PivotTableMove:
      d.showMovePivotTable();
      return true;
    case CommandNames.PivotTableClearAll:
      return withPivot(d, (pivot) => {
        for (const field of pivot.getFieldsByArea())
          pivotCommandView(pivot).updateField(field.fieldName, -1);
      });
    case CommandNames.PivotTableClearFilters:
      return withPivot(d, (pivot) => {
        for (const field of pivot.getFieldsByArea()) {
          pivot.labelFilter(field.fieldName, null);
          pivot.valueFilter(field.fieldName, null);
        }
      });
    default:
      return undefined;
  }
}
