import {
  extendView,
  recordView,
  type SheetInternals,
} from './core-internals.ts';

/**
 * Status-bar number format, measured black-box against the official bar (TASK 103):
 * 10 significant digits, then plain number text (`153.33333333333334` -> `153.3333333`,
 * float noise cleaned, `3e+21` exponential at >=1e21), thousands-agnostic.
 * TASK 122: the official bar writes the DECIMAL separator of the active culture
 * (`1236568,391` with it-IT), so the plain text re-points that one character.
 */
export function statusNumber(value: number, decimalSeparator?: string): string {
  if (!Number.isFinite(value)) return String(value);
  const text = String(Number(value.toPrecision(10)));
  return decimalSeparator && decimalSeparator !== '.'
    ? text.split('.').join(decimalSeparator)
    : text;
}

/** Decimal separator of the workbook's active culture (CultureManager), undefined when unknown. */
export function cultureDecimalSeparator(designer: {
  gc?: unknown;
}): string | undefined {
  try {
    // The caller supplies a generic namespace (including script-tag installs);
    // this optional structural view accesses only the culture service.
    const common = (
      designer.gc as
        | {
            Spread?: {
              Common?: {
                CultureManager?: {
                  culture(): string;
                  getCultureInfo(name: string): {
                    NumberFormat?: { numberDecimalSeparator?: string };
                  };
                };
              };
            };
          }
        | undefined
    )?.Spread?.Common;
    const manager = common?.CultureManager;
    if (!manager) return undefined;
    return manager.getCultureInfo(manager.culture())?.NumberFormat
      ?.numberDecimalSeparator;
  } catch {
    return undefined;
  }
}

/** A cell value the trial treats as a calculation error (object wrapper on both engines). */
function isErrorValue(value: unknown): boolean {
  if (value === null || typeof value !== 'object' || Array.isArray(value))
    return false;
  const errorValue = recordView(value);
  if (typeof errorValue.error === 'string' && errorValue.error.startsWith('#'))
    return true;
  return (
    typeof errorValue._code === 'number' ||
    typeof errorValue._error === 'string'
  );
}

/** Excel serial of a Date (the trial stores dates as serials, so aggregates see numbers). */
function dateSerial(value: Date): number {
  return Math.round((value.getTime() - Date.UTC(1899, 11, 30)) / 86400000);
}

/**
 * TASK 147 (official battery): the bar's aggregates over the selection —
 *  * hidden rows/columns are excluded from EVERY aggregate, Count included;
 *  * Count counts every non-empty visible cell ('', booleans, dates, errors included);
 *  * the numeric aggregates (Average/Sum/Numerical Count/Min/Max) cover values that are
 *    numbers (dates as serials; booleans and text excluded) and disappear as a group as
 *    soon as ANY visible cell of the selection is an error;
 *  * the whole stats group is hidden while fewer than two cells are counted.
 */
export function statusBarAggregates(sheet: {
  getSelections(): {
    row: number;
    col: number;
    rowCount: number;
    colCount: number;
  }[];
  getValue(row: number, col: number): unknown;
  getRowCount(): number;
  getColumnCount(): number;
  getRowVisible(row: number): boolean;
  getColumnVisible(col: number): boolean;
}): {
  count: number;
  numeric: number;
  sum: number;
  min: number;
  max: number;
  hasError: boolean;
} {
  let sum = 0,
    numeric = 0,
    count = 0,
    min = Infinity,
    max = -Infinity;
  let hasError = false;
  let usedRow = -1,
    usedCol = -1;
  try {
    const used = extendView<Pick<SheetInternals, '_usedRange'>, typeof sheet>(
      sheet,
    )._usedRange();
    usedRow = used.row;
    usedCol = used.col;
  } catch {
    /* no internal view (unit tests) — scan the selection as given */
  }
  for (const range of sheet.getSelections()) {
    const R = sheet.getRowCount(),
      C = sheet.getColumnCount();
    const r0 = Math.max(0, range.row),
      c0 = Math.max(0, range.col);
    const rc = range.rowCount < 0 ? R : range.rowCount,
      cc = range.colCount < 0 ? C : range.colCount;
    let r1 = Math.min(r0 + rc - 1, R - 1),
      c1 = Math.min(c0 + cc - 1, C - 1);
    if (usedRow >= 0) {
      r1 = Math.min(r1, usedRow);
      c1 = Math.min(c1, usedCol);
    }
    for (let row = r0; row <= r1; row++) {
      if (!sheet.getRowVisible(row)) continue;
      for (let col = c0; col <= c1; col++) {
        if (!sheet.getColumnVisible(col)) continue;
        const value = sheet.getValue(row, col);
        if (value == null) continue;
        count++;
        if (isErrorValue(value)) {
          hasError = true;
          continue;
        }
        let numericValue: number | undefined;
        if (typeof value === 'number') numericValue = value;
        else if (value instanceof Date) numericValue = dateSerial(value);
        if (numericValue !== undefined && Number.isFinite(numericValue)) {
          numeric++;
          sum += numericValue;
          if (numericValue < min) min = numericValue;
          if (numericValue > max) max = numericValue;
        }
      }
    }
  }
  return {
    count,
    numeric,
    sum,
    min: numeric ? min : NaN,
    max: numeric ? max : NaN,
    hasError,
  };
}
