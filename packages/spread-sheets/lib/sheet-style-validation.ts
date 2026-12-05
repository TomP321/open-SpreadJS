import { VIEW } from './sheet-style-area.ts';
import type { Worksheet } from './worksheet.ts';
import { Range } from './primitives.ts';
import type { DefaultDataValidator } from './features/data-validation.ts';

export function getDataValidator(
  sheet: Worksheet,
  row: number,
  col: number,
  area = VIEW,
): unknown {
  if (area === VIEW) {
    for (const record of sheet.validationRecords)
      if (record.ranges.some((range) => range.contains(row, col)))
        return record.validator;
  }
  // TASK 134 (battery 5 `dvRemove.v0`): after `setDataValidator(r, c, null)` the trial answers
  // `undefined` (a bare property read), not null.
  return sheet.cell(row, col, area)?.validator;
}

export function _setDataValidator(
  sheet: Worksheet,
  ranged: boolean,
  row: number,
  col: number,
  third: unknown,
  fourth: number,
  fifth?: unknown,
  sixth?: number,
): void {
  const rows = ranged ? Number(third) : 1,
    cols = ranged ? fourth : 1,
    value = ranged ? fifth : third,
    area = ranged ? sixth : fourth;
  void area;
  const range = new Range(row, col, rows, cols);
  // TASK 134 battery 6 (`batt6.dvRemove`, `batt6b.dvRemove`): removing validators over a range
  // announces a `CellChanged` with property `validator` at the range start (old validator
  // object, new null); adding one fires nothing.
  let removedValidator: DefaultDataValidator | undefined;
  if (!value)
    for (const record of sheet.validationRecords)
      if (
        record.ranges.some(
          (existing) =>
            existing.row < range.row + range.rowCount &&
            range.row < existing.row + existing.rowCount &&
            existing.col < range.col + range.colCount &&
            range.col < existing.col + existing.colCount,
        )
      ) {
        removedValidator = record.validator;
        break;
      }
  sheet._setValidatorRecord(
    range,
    (value ?? null) as DefaultDataValidator | null,
  );
  if (removedValidator)
    sheet.changed(
      range.row,
      range.col,
      VIEW,
      'validator',
      removedValidator,
      null,
    );
}
export function isValid(
  sheet: Worksheet,
  row: number,
  column: number,
  value: unknown,
): boolean {
  const validator = sheet.getDataValidator(
    row,
    column,
  ) as DefaultDataValidator | null;
  if (!validator || typeof validator.isValid !== 'function') return true;
  return validator.isValid(sheet, row, column, value);
}
export function _removeValidatorRanges(sheet: Worksheet, range: Range): void {
  sheet._setValidatorRecord(range, null);
}
