import type { SlotAccess } from './sparkline-ex-slots.ts';
import type { EvalContext } from '../calc/evaluate.ts';
/** Trial-observed argument-shape checks; failures evaluate to `#VALUE!`. */
export type Validator = (
  slots: SlotAccess,
  ctx?: EvalContext,
  nearData?: boolean,
) => boolean;

/** A data range's first column holds dates or nothing; other values are invalid. */
export const dateRangeValidator =
  (index: number): Validator =>
  (slots) => {
    const rows = slots.rows(index);
    if (!rows) return false;
    return rows.every(
      (row) =>
        row[0] === null ||
        row[0] === undefined ||
        row[0] === '' ||
        row[0] instanceof Date,
    );
  };

/** `pointIndex` is one scalar: a literal or a single cell. */
export const singleValueValidator =
  (index: number): Validator =>
  (slots) => {
    const rows = slots.rows(index);
    if (!rows) return true;
    return rows.length === 1 && rows[0].length === 1;
  };

/** A slot must be numeric (text values are invalid). */
export const numericValidator =
  (index: number): Validator =>
  (slots) => {
    const value = slots.raw(index);
    if (value instanceof Date) return false;
    if (typeof value === 'string')
      return value.trim() !== '' && Number.isFinite(Number(value));
    return typeof value === 'number' && Number.isFinite(value);
  };

/** TASK 124 (measured): a multi-cell reference in the first slot is invalid
 * (MONTHSPARKLINE(A1:A3,1,2) -> #VALUE!), a single cell reference passes through. */
export const firstSlotNot2D: Validator = (slots) => {
  const area = slots.area(0);
  return !area || (area.rowCount === 1 && area.colCount === 1);
};

/** TASK 126: does the anchor ROW carry data cells (the trial's sparkline default-data
 * neighbourhood)? Measured: the sparklines-ex fixture grid (values at G:L, dates at G:H)
 * answers yes, the battery grid (data only at rows 0-2) answers no for the test anchors. */
export function anchorRowHasData(ctx: EvalContext | undefined): boolean {
  if (!ctx) return false;
  const sheet = ctx.sheet;
  const columnCount = sheet.getColumnCount();
  for (let col = 0; col < columnCount; col++) {
    if (col === ctx.col) continue;
    const value = sheet.getValue(ctx.row, col);
    if (value !== null && value !== undefined && value !== '') return true;
  }
  return false;
}
