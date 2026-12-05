import type { Worksheet } from './worksheet.ts';
import { Range } from './primitives.ts';
import type { DefaultDataValidator } from './features/data-validation.ts';
import { subtractRange } from './sheet-common.ts';

export function _setValidatorRecord(
  sheet: Worksheet,
  range: Range,
  validator: DefaultDataValidator | null,
): void {
  const next: { ranges: Range[]; validator: DefaultDataValidator }[] = [];
  for (const record of sheet.validationRecords) {
    const remaining: Range[] = [];
    for (const existing of record.ranges)
      remaining.push(...subtractRange(existing, range));
    if (remaining.length)
      next.push({ ranges: remaining, validator: record.validator });
  }
  if (validator) {
    const existing = next.find((record) => record.validator === validator);
    if (existing)
      existing.ranges.push(
        new Range(range.row, range.col, range.rowCount, range.colCount),
      );
    else
      next.push({
        ranges: [
          new Range(range.row, range.col, range.rowCount, range.colCount),
        ],
        validator,
      });
  }
  sheet.validationRecords = next;
  for (const record of sheet.validationRecords) {
    // Validators created outside the class (custom objects) may lack `_ranges`.
    if (typeof record.validator._ranges === 'function')
      record.validator._ranges(record.ranges);
  }
  for (let r = range.row; r < range.row + range.rowCount; r++)
    for (let c = range.col; c < range.col + range.colCount; c++) {
      const cell = sheet.cell(r, c);
      if (!cell) continue;
      if (validator) cell.validator = validator;
      else delete cell.validator;
      sheet.prune(r, c);
    }
  sheet.batch.invalidate();
}
