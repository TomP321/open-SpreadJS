import type { DesignerApi as Designer } from '../designer-api.ts';
import { isPivotCommand } from './command-names.ts';
import { CommandNames } from '../names-generated.ts';
import { activePivot } from './active-pivot.ts';
import { pivotOptions } from './pivot-mutation.ts';
import { pivotActiveFieldName } from './active-field.ts';

/* ------------------------------------------- contextual tab state ---- */

/** Enablement of the pivot commands (mirrors the trial's greyed-out buttons). */
export function pivotCommandEnabled(
  d: Designer,
  name: string,
): boolean | undefined {
  if (!isPivotCommand(name)) return undefined;
  if (
    name === CommandNames.InsertPivotTable ||
    name === CommandNames.InsertPivotTableFromDataTable
  )
    return true;
  const pivot = activePivot(d);
  if (!pivot) return false;
  const options = pivotOptions(pivot);
  switch (name) {
    case CommandNames.PivotTableActiveField:
      return false; // read-only mirror in the trial
    case CommandNames.PivotTableButtons:
      return options.showDrill !== undefined ? true : true;
    case CommandNames.PivotTableFieldSetting:
    case CommandNames.PivotTableValueFieldSetting:
      return !!pivotActiveFieldName(d);
    case CommandNames.PivotTableClearAll:
      return pivot.getFieldsByArea().length > 0;
    case CommandNames.PivotTableExpandField:
    case CommandNames.PivotTableCollapseField:
      return !!pivotActiveFieldName(d) && pivot.getFieldsByArea(1).length > 0;
    default:
      return true;
  }
}

/** Checked/value state of the pivot commands for the ribbon controls. */
export function pivotCommandState(
  d: Designer,
  name: string,
): { checked?: boolean; value?: string | number } | undefined {
  if (!isPivotCommand(name)) return undefined;
  const pivot = activePivot(d);
  if (!pivot) return undefined;
  const options = pivotOptions(pivot);
  switch (name) {
    case CommandNames.PivotTableFieldList:
      return { checked: d._pivotFieldListOpen };
    case CommandNames.PivotTableRowHeaders:
      return { checked: options.showRowHeader !== false };
    case CommandNames.PivotTableColumnHeaders:
      return { checked: options.showColumnHeader !== false };
    case CommandNames.PivotTableBandedRows:
      return { checked: !!options.bandRows };
    case CommandNames.PivotTableBandedColumns:
      return { checked: !!options.bandColumns };
    case CommandNames.PivotTableShowHeaders:
      return { checked: options.showHeaders !== false };
    case CommandNames.PivotTableButtons:
      return { checked: options.showDrill !== false };
    case CommandNames.PivotTableName:
      return { value: String(pivot.name()) };
    case CommandNames.PivotTableActiveField:
      return { value: pivotActiveFieldName(d) };
    default:
      return undefined;
  }
}
