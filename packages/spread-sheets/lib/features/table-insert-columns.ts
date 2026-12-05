import { Range } from '../primitives.ts';
import { TableColumn } from './table-style.ts';
import { type TableMutationState } from './table-mutation-state.ts';

export function tableInsertColumns(
  table: TableMutationState,
  col: number,
  count: number,
  isInsertAfter?: boolean,
): void {
  const sheet = table.sheet;
  const start = table._paramIndex(col, 'col');
  const amount = Math.max(0, table._paramIndex(count, 'col'));
  // The trial validates the *argument* against the table width (probes
  // f40c-insert-edge vs f40e-insert-bounds): `col` must name an existing
  // column; `isInsertAfter` then moves the insertion point one further.
  if (start >= table.colCount && !(start === 0 && table.colCount === 0))
    throw table._rangeError('col');
  const pos = isInsertAfter === true ? start + 1 : start;
  if (pos > table.colCount || pos + amount > sheet.getColumnCount() - table.col)
    throw table._rangeError('col');
  const header = table.headerIndex();
  const rowStart = header >= 0 ? header : table.row;
  const rowEnd = rowStart + table.rowCount + (header >= 0 ? 1 : 0) - 1;
  table._checkMoveConflict(
    'col',
    table.col + pos,
    table.col + table.colCount - 1,
    amount,
    rowStart,
    rowEnd,
  );
  const originalColCount = table.colCount;
  table._syncNamesFromHeader();
  const originalHeaders = table.columns.map((column) =>
    String(column.name() ?? ''),
  );
  const originalBlankIndices = new Set(table._blankColumns);
  sheet._shiftColumnsInRows(table.col + pos, amount, rowStart, rowEnd, false);
  table.colCount += amount;
  let nextId = table._nextColumnId();
  const usedNames = new Set(originalHeaders);
  for (let offset = 0; offset < amount; offset++) {
    const at = pos + offset;
    const headerValue =
      header >= 0
        ? (sheet.areas.get(0)?.cells.getValue(header, table.col + at) ?? null)
        : undefined;
    const leftName =
      at > 0 ? String(table.columns[at - 1].name() ?? '') : undefined;
    const name =
      headerValue !== null &&
      headerValue !== undefined &&
      String(headerValue) !== ''
        ? String(headerValue)
        : table._blankColumnName(
            at,
            offset,
            originalColCount,
            originalHeaders,
            originalBlankIndices,
            leftName,
            at > 0 && table._blankColumns.has(at - 1),
            usedNames,
          );
    usedNames.add(name);
    const column = new TableColumn(nextId++, undefined, name);
    table.columns.splice(at, 0, column);
    const remapped = new Set<number>();
    for (const index of table._blankColumns)
      remapped.add(index >= at ? index + 1 : index);
    remapped.add(at);
    table._blankColumns.clear();
    for (const index of remapped) table._blankColumns.add(index);
  }
  if (table.columns.length > table.colCount)
    table.columns.length = table.colCount;
  if (header >= 0) table.writeHeaderValues();
  for (let c = 0; c < table.colCount; c++)
    table.filter.filterButtonVisible(c, true);
  const data = table.dataRange();
  table.filter.range = new Range(
    data.row,
    data.col,
    data.rowCount,
    data.colCount,
  );
  table.filter.extendedRange = table.filter.range;
  sheet._tablesChanged();
}
