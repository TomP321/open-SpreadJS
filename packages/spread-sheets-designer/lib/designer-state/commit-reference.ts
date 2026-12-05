import type { DesignerApi as Designer } from '../designer-api.ts';
import {
  applySelection,
  isDefinedNameToken,
  parseNameBoxEntry,
  resolveReference,
} from '../dialogs/GoToDialogs.tsx';
import { definedNames, validDefinedName } from '../defined-names.ts';
import { absoluteNameReference } from './absolute-reference.ts';

/**
 * Commits a name-box entry as the new selection; false when it resolves to nothing.
 * TASK 147 (official battery): the trial accepts plain references (`B7`), ranges
 * (`A1:C5`), CROSS-SHEET references (`Sheet2!B2` — it switches the sheet) and DEFINED
 * NAMES of workbook or active-sheet scope; anything else is refused and the box
 * restores the previous text (probe t147 nbCross/nbInvalid). The same resolver the
 * Go To dialog uses, so all three spellings behave identically.
 */
export function commitDesignerReference(
  d: Designer,
  reference: string,
): boolean {
  // TASK 159 (name box battery `.probe/f159/nb7.json`): the trial does not trim — blanks around the entry or a
  // leading `=` make it invalid; an EMPTY entry is a silent no-op (no alert).
  if (!reference) return true;
  if (reference !== reference.trim() || reference.startsWith('=')) return false;
  const text = reference;
  const list = parseNameBoxEntry(d, text);
  if (list) {
    const workbook = d.getWorkbook();
    if (workbook.getActiveSheet() !== list.sheet)
      workbook.setActiveSheet(list.sheet.name());
    // TASK 161 (`.probe/t161/nb3.mjs`, both sides): a reference beyond the sheet clamps its START to the last
    // row/column (`Z99` on a 20-column sheet lands on T99, `AA:AB` selects [-1,19,-1,2]); the extent is kept
    // (`B2:Z300` stays 299x25). Bands keep their -1 marker.
    const rowCount = list.sheet.getRowCount(),
      columnCount = list.sheet.getColumnCount();
    const ranges = list.ranges.map((bounds) => ({
      ...bounds,
      row: bounds.row < 0 ? bounds.row : Math.min(bounds.row, rowCount - 1),
      col: bounds.col < 0 ? bounds.col : Math.min(bounds.col, columnCount - 1),
    }));
    const first = ranges[0]!;
    applySelection(d, list.sheet, ranges, {
      row: Math.max(0, first.row),
      col: Math.max(0, first.col),
    });
    d.invalidate();
    return true;
  }
  const target = resolveReference(d, text);
  if (target && !target.name) {
    const rowCount = target.sheet.getRowCount(),
      columnCount = target.sheet.getColumnCount(),
      bounds = target.bounds;
    const row = Math.min(bounds.row, rowCount - 1),
      col = Math.min(bounds.col, columnCount - 1);
    // (`B2:Z300` keeps its 299x25 extent on the trial; only the START is clamped — a single cell therefore lands on the last cell)
    target.bounds = {
      row,
      col,
      rowCount: bounds.rowCount,
      colCount: bounds.colCount,
    };
  }
  if (!target) {
    // TASK 147 (official battery nameBox + `.probe` define-via-namebox probe): typing a valid
    // defined-NAME token that is neither an existing name nor a cell reference DEFINES it for the
    // current selection on the trial (workbook scope, absolute `Sheet!$A$1` formula) — it does NOT
    // alert and does NOT move the selection. A genuinely invalid entry still falls through to the
    // caller's "You must enter a valid reference…" alert.
    // `A1048577` (row past the sheet) is an invalid reference there, `XFE1` (column past XFD) a legal name.
    if (
      isDefinedNameToken(text) &&
      validDefinedName(text) &&
      !/^[A-Za-z]{1,3}\d{7,}$/.test(text)
    ) {
      const workbook = d.getWorkbook();
      const sheet = workbook.getActiveSheet();
      const already = definedNames(workbook).some(
        (entry) =>
          entry.name.toLowerCase() === text.toLowerCase() &&
          (entry.scope === 'Workbook' || entry.scope === sheet.name()),
      );
      if (!already) {
        try {
          workbook.addCustomName(text, absoluteNameReference(sheet), 0, 0, '');
          d.invalidate();
        } catch {
          /* an engine rejection keeps the silent no-op (no alert) */
        }
      }
      return true;
    }
    return false;
  }
  const workbook = d.getWorkbook();
  const activeSheet = workbook.getActiveSheet();
  if (activeSheet !== target.sheet)
    workbook.setActiveSheet(target.sheet.name());
  applySelection(d, target.sheet, [target.bounds], target.bounds);
  if (target.name)
    d.setNameBoxSelection(target.name, target.bounds.row, target.bounds.col);
  d.invalidate();
  return true;
}
