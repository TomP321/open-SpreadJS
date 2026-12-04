import type { Worksheet } from '../worksheet.ts';
import { outOfBounds } from '../sheet-common.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function setFormula(
    sheet: Worksheet,
    row: number,
    col: number,
    value: string | null,
    area = VIEW,
    /**
     * `true` for internal replays that carry the STORED (canonical English) text (paste/undo
     * round trips of raw store values). The public call keeps `false` and parses with the
     * active calc language package, so user input may be localized.
     */
    canonicalParse = false,
): void {
    if (outOfBounds(sheet, row, col, area)) return; // TASK 134 `setFormula_oob`/`setFormula_neg`: trial does not throw, writes nothing
    if (sheet.options.isProtected && sheet.getActualStyle(row, col, area).locked !== false) return;
    let stored = value ? value.replace(/^=/, '') : null;
    let parsedAst: import('../calc/parser.ts').AstNode | undefined;
    let parsedR1c1: boolean | undefined;
    if (stored && sheet.calcEngine?.parseFormula && area === VIEW) {
      const original = stored;
      const canonical = canonicalParse
        ? sheet.calcEngine.parseFormulaText?.(sheet, stored, sheet.calcEngine.isR1C1?.() ?? false, undefined) ??
          sheet.calcEngine.parseFormula(sheet, row, col, stored)
        : sheet.calcEngine.parseFormula(sheet, row, col, stored);
      if (canonical !== undefined) {
        stored = canonical;
        const last = sheet.calcEngine.lastParsed;
        if (last && last.text === original && (canonicalParse ? last.language === undefined : true)) {
          parsedAst = last.ast;
          parsedR1c1 = last.r1c1;
        }
      }
    }
    const cell = sheet.ensure(row, col, area),
      old = cell.formula ?? null,
      oldValue = cell.value;
    if (old === stored) {
      // Re-setting the same text still re-creates the trial's formula model: a
      // custom function removed in the meantime is no longer bound to the cell,
      // so it answers `#NAME?` again. The stored value and the spill output stay.
      if (stored && area === VIEW) sheet.calcEngine?.rebindFormula?.(sheet, row, col);
      return;
    }
    if (stored) {
      cell.formula = stored;
      delete cell.value;
    } else {
      delete cell.formula;
    }
    sheet.prune(row, col, area);
    if (area === VIEW) sheet.markDirty(row, col, oldValue, cell.value ?? null);
    sheet.queueCalc({
      kind: 'formula',
      row,
      col,
      formula: cell.formula ?? null,
      ast: parsedAst,
      r1c1: parsedR1c1,
      fresh: old === null,
    });
    sheet.changed(row, col, area, 'formula', old, value);
}
