import { PivotTable } from './pivot-table.ts';
import type { PivotTableTheme } from './theme.ts';
import type {
  PivotTableLayoutType,
  IPivotTableOption,
  PivotSource,
} from './types.ts';
import type { ManagerState } from './manager-state.ts';
import { nextCacheId } from './manager-cache-id.ts';
export function addPivotTable(
  this: ManagerState,
  name: string,
  sourceData: PivotSource,
  row: number,
  col: number,
  layout?: PivotTableLayoutType,
  theme?: string | PivotTableTheme,
  options?: IPivotTableOption,
): PivotTable {
  const pivotName = String(name);
  if (this.findByName(pivotName))
    throw new Error('The pivot table name already exists in the workbook.');
  // Contract (d.ts example): without an explicit theme a new pivot uses the
  // workbook's defaultPivotTableTheme (TASK 93). With no default registered the
  // trial falls back to Pivot Style Light 16 (measured: styleName PivotStyleLight16).
  // PivotSheet exposes only a structural parent; this optional workbook method is not declared there.
  const themeOrDefault =
    theme ??
    (
      this.sheet.parent as
        | { defaultPivotTableTheme?: () => PivotTableTheme | undefined }
        | undefined
    )?.defaultPivotTableTheme?.() ??
    'light16';
  const table = new PivotTable(
    pivotName,
    this.sheet,
    row,
    col,
    layout,
    themeOrDefault,
    options,
  );
  table._setCacheId(nextCacheId(this.sheet.parent));
  this.tables.push(table);
  try {
    table._init(sourceData, row, col);
  } catch (error) {
    this.tables = this.tables.filter((item) => item !== table);
    throw error;
  }
  return table;
}
