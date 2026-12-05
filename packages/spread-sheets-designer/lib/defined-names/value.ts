import type { GCRoot, Workbook } from '../core-internals.ts';
import type { DefinedNameEntry } from './entries.ts';

/**
 * Cell value of a defined name, formatted the way the trial's Value column
 * shows it: an array or range reference becomes `{...}`, an error keeps its
 * text (`#REF!`), a constant is shown as its value.
 */
export function definedNameValue(
  gc: GCRoot,
  workbook: Workbook,
  entry: DefinedNameEntry,
): string {
  const expression = entry.refersTo.replace(/^=/, '');
  const inline = /#(REF|NAME|VALUE|DIV\/0|NULL|NUM|N\/A)[!?]/.exec(expression);
  if (inline) return inline[0];
  // Bare reference (no operators, no functions): the trial's Value column reads
  // it as CELLS, not through implicit intersection — evaluateFormula would
  // coerce a multi-cell range to a scalar and answer `#VALUE!`, so short-circuit:
  // a single cell answers its value, a multi-cell range answers `{...}`.
  const bare =
    /^(?:(?:'([^']+)'|([A-Za-z_][A-Za-z0-9_.]*))!)?\$?([A-Za-z]{1,3})\$?([1-9][0-9]*)(?::\$?([A-Za-z]{1,3})\$?([1-9][0-9]*))?$/.exec(
      expression,
    );
  if (bare) {
    const column = (letters: string): number =>
      letters
        .toUpperCase()
        .split('')
        .reduce((sum, ch) => sum * 26 + (ch.charCodeAt(0) - 64), 0) - 1;
    const sheetName = bare[1] ?? bare[2] ?? null;
    const sheet = sheetName
      ? workbook.getSheetFromName(sheetName)
      : workbook.getActiveSheet();
    if (sheet) {
      const row = Number(bare[4]) - 1;
      const col = column(bare[3]!);
      const endRow = bare[5] ? Number(bare[6]) - 1 : row;
      const endCol = bare[5] ? column(bare[5]) : col;
      if (row === endRow && col === endCol) {
        const value = sheet.getValue(row, col);
        return value === undefined || value === null ? '' : String(value);
      }
      return '{...}';
    }
  }
  const sheets = Array.from({ length: workbook.getSheetCount() }, (_, i) =>
    workbook.getSheet(i),
  );
  const owner =
    entry.scope === 'Workbook'
      ? sheets[0]
      : (sheets.find((sheet) => sheet.name() === entry.scope) ?? sheets[0]);
  try {
    const value: unknown = gc?.Spread?.Sheets?.CalcEngine?.evaluateFormula?.(
      owner,
      expression,
      0,
      0,
    );
    if (value === undefined || value === null) return '{...}';
    if (typeof value === 'object') {
      // Calculation errors may carry either property; convert the payload as before, without requiring a string.
      const errorValue = value as { error?: unknown; _error?: unknown };
      const error = errorValue.error ?? errorValue._error;
      if (error) return String(error);
      return '{...}';
    }
    return String(value);
  } catch {
    return '{...}';
  }
}
