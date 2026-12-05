import { CF } from './filter-menu-conditions.ts';
import type { Worksheet } from '../worksheet.ts';
import type { RowFilterBase } from './filters.ts';
import { Range } from '../primitives.ts';

export function filterMenuValues(
  sheet: Worksheet,
  filter: RowFilterBase,
  range: Range,
  column: number,
) {
  const values = new Map<string, unknown>();
  for (let row = range.row; row < range.row + range.rowCount; row++) {
    const value = sheet.getValue(row, range.col + column);
    values.set(
      value instanceof Date ? value.toISOString() : String(value ?? ''),
      value,
    );
  }
  /* TASK 155 item 6 (probe `.probe/t155/shots/probeB-menu-official.png` and
   * `filter-top0menu-official.png`: `Five, Three, (Blanks)` and `A, Q1, Q3, (Blanks)`): an empty
   * cell is listed LAST in the value list, whatever the other values sort to. */
  const isBlank = (value: unknown): boolean =>
    value === null || value === undefined || value === '';
  const sorted = [...values].sort((a, b) => {
    const blank = (isBlank(a[1]) ? 1 : 0) - (isBlank(b[1]) ? 1 : 0);
    if (blank) return blank;
    return typeof a[1] === 'number' && typeof b[1] === 'number'
      ? a[1] - b[1]
      : a[0].localeCompare(b[0]);
  });
  let kind: 'Text' | 'Number' | 'Date' = 'Text';
  if (sorted.some(([, value]) => value instanceof Date)) kind = 'Date';
  else if (sorted.some(([, value]) => typeof value === 'number'))
    kind = 'Number';
  const columnRange = new Range(
    range.row,
    range.col + column,
    range.rowCount,
    1,
  );
  const selected = new Set(
    sorted
      .filter(
        ([, value]) =>
          !filter.isFiltered(column) ||
          filter.getFilterItems(column).some((condition) => {
            if (!condition.ranges?.().length)
              condition._setFilterColumnRange?.(columnRange);
            const json = condition.toJSON?.();
            // The trial's list dialog treats an area condition with a comma-joined
            // string as an empty selection (only an array marks values as selected).
            if (
              json?.conType === CF.ConditionType.areaCondition &&
              typeof json.expected === 'string'
            )
              return false;
            return condition.evaluate(
              sheet,
              range.row,
              range.col + column,
              value,
            );
          }),
      )
      .map(([key]) => key),
  );
  return { values, sorted, kind, selected };
}
