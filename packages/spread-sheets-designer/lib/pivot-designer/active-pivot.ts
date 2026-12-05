import type { DesignerApi as Designer } from '../designer-api.ts';
import type { PivotTable } from './types.ts';
import { activeSheet, topCell } from '../commands/base.ts';

/* ------------------------------------------------------------ active pivot --- */

/** The pivot table under the active cell (the trial's "active" pivot), or null. */
export function activePivot(d: Designer): PivotTable | null {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  try {
    return sheet.pivotTables.findPivotTable(row, col) ?? null;
  } catch {
    return null;
  }
}

/** True while the active cell is inside a pivot table (contextual tabs trigger). */
export function hasActivePivot(d: Designer): boolean {
  return activePivot(d) !== null;
}

/** Every pivot table of the workbook, in sheet order. */
export function allPivots(d: Designer): PivotTable[] {
  const wb = d.getWorkbook();
  const out: PivotTable[] = [];
  for (let i = 0; i < wb.getSheetCount(); i++)
    out.push(...wb.getSheet(i).pivotTables.all());
  return out;
}

/** The pivot the panel/dialogs target: the remembered panel pivot, else the active one. */
export function pivotPanelTable(d: Designer): PivotTable | null {
  if (d._pivotFieldListName) {
    const wb = d.getWorkbook();
    for (let i = 0; i < wb.getSheetCount(); i++) {
      const pivot = wb.getSheet(i).pivotTables.get(d._pivotFieldListName);
      if (pivot) return pivot;
    }
  }
  return activePivot(d);
}

/* --------------------------------------------------------------- naming --- */

/** Unique pivot-table name for a new pivot ('PivotTable1', … like the trial). */
export function nextPivotName(d: Designer): string {
  const used = new Set(
    allPivots(d).map((pivot) => String(pivot.name()).toLowerCase()),
  );
  for (let n = 1; n < 10_000; n++) {
    const name = `PivotTable${n}`;
    if (!used.has(name.toLowerCase())) return name;
  }
  return 'PivotTable';
}

/* =========== TASK 77: calculated fields/items, solve order, list formulas ===========
 * Measured on the trial through the live Designer (apps/designer-compare, server 5188;
 * .probe/t77/run/t77-pivot-probe3.json, t77-pivot-dialogs.json, t77-pivot-semantics.json,
 * t77-calc-open.json and probes 9-14):
 *  - every Fields/Items & Sets entry opens a dialog; List Formulas writes a report sheet;
 *  - the dialogs apply their model change when the inner Add/Modify/Delete is clicked and
 *    OK/Cancel only close them (Cancel does NOT undo an earlier Add — measured);
 *  - the calculated-field Add is reproduced by the two public calls
 *      pivotTable.addCalcField(name, formula)
 *      pivotTable.add(name, 'Sum of ' + name, PivotTableFieldType.valueField, SubtotalType.sum)
 *    which give byte-identical `getCalcFields()`, `getFieldsByArea()` and pivot cell values on
 *    both sides (.probe/t77/run/t77-pivot-semantics.json, probe 8);
 *  - the solve-order list shows one `source[item] = formula` row per calculated item ordered by
 *    priority, Move Up/Move Down swaps the priorities, Delete drops the item. Our core keeps the
 *    priority on `updateCalcItem` (a core-model gap, out of the designer's scope), so the designer
 *    re-orders through the public remove/add API: re-adding writes the items in the new order and
 *    assigns 1..n — the state the trial's own remove/re-add measurement produces
 *    (.probe/t77/run/t77-pivot-semantics.json, probe 5D).
 */

/** The pivots of the sheet that hosts `pivot` (List Formulas works per pivot table). */
export function pivotsOfSheet(d: Designer, pivot: PivotTable): PivotTable[] {
  const wb = d.getWorkbook();
  for (let i = 0; i < wb.getSheetCount(); i++) {
    const pivots = wb.getSheet(i).pivotTables.all();
    if (pivots.some((item) => item.name() === pivot.name())) return pivots;
  }
  return [pivot];
}

/** The pivot the TASK 77 dialogs target: the panel pivot, else the one under the active cell. */
export function dialogPivot(d: Designer): PivotTable | null {
  return pivotPanelTable(d) ?? activePivot(d);
}
