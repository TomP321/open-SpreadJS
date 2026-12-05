import type { Worksheet } from '../worksheet.ts';
import { GC } from '../generated/enums.ts';
import { worksheetFromJSON } from '../sheet-serialization.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function openDefaultNodes(sheet: Worksheet): void {
  sheet._defaultNodeRealized = true;
  for (const area of [VIEW, SheetArea.rowHeader, SheetArea.colHeader]) {
    const areaData = sheet.area(area);
    if (areaData && areaData.omitDefaultNode) delete areaData.omitDefaultNode;
  }
}

export function notifyTablesChanged(sheet: Worksheet): void {
  sheet._formatterEpoch++;
  // The concrete calc engine exposes the optional table-dependency hook outside ICalcEngine.
  (
    sheet.calcEngine as { tablesChanged?: () => void } | undefined
  )?.tablesChanged?.();
  sheet.slicers._refreshForTables();
  /* TASK 109: table styles join the actual-style cascade, so a table add/remove/
   * edit must invalidate the view's resolved-style cache too (a plain repaint
   * re-paints the stale cached styles: bands/header colours stay invisible). */
  sheet.invalidateLayout();
}

export function loadWorksheetJSON(sheet: Worksheet, settings: object): void {
  worksheetFromJSON(sheet, settings);
  // TASK 128 (trial `.probe/t128-probe5.json`/`.probe/t128-probe6.json`): the sheet's whole
  // content is replaced, so the replaced content's stored formulas must leave the calc
  // graph — otherwise a later edit to a precedence recalculates a phantom cell the trial
  // no longer has. Rebuild the calc state from the new content. `Workbook.fromJSON`
  // reloads every sheet once at its end, so it suppresses this per-sheet rebuild.
  if (!sheet.parent?._jsonLoading) sheet.calcEngine?.loadFormulas?.();
}
