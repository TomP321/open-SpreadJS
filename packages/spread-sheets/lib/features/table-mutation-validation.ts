import { type Table } from './table-model.ts';
import { type TableMutationState } from './table-mutation-state.ts';

export function tableParamIndex(
  table: TableMutationState,
  value: unknown,
  name: 'col' | 'row',
): number {
  if (typeof value === 'string') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      if (parsed < 0) throw table._rangeError(name);
      return Math.trunc(parsed);
    }
    return 0;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    if (value < 0) throw table._rangeError(name);
    return Math.trunc(value);
  }
  if (value === undefined || value === null) return 0;
  throw table._rangeError(name);
}

export function tableCheckMoveConflict(
  table: Table,
  axis: 'row' | 'col',
  sourceStart: number,
  sourceEnd: number,
  delta: number,
  crossStart: number,
  crossEnd: number,
): void {
  if (sourceEnd < sourceStart || crossEnd < crossStart) return;
  for (const other of table.sheet.tables.all()) {
    if (other === table) continue;
    const otherRange = other.range();
    const crossFrom = Math.max(
      axis === 'row' ? other.col : otherRange.row,
      crossStart,
    );
    const crossTo = Math.min(
      axis === 'row'
        ? other.col + other.colCount - 1
        : otherRange.row + otherRange.rowCount - 1,
      crossEnd,
    );
    if (crossTo < crossFrom) continue;
    const alongStart = axis === 'row' ? otherRange.row : other.col;
    const alongEnd =
      axis === 'row'
        ? otherRange.row + otherRange.rowCount - 1
        : other.col + other.colCount - 1;
    for (let source = sourceStart; source <= sourceEnd; source++) {
      const destination = source + delta;
      if (destination < alongStart || destination > alongEnd) continue;
      for (let cross = crossFrom; cross <= crossTo; cross++) {
        const occupied =
          axis === 'row'
            ? table.sheet.getValue(cross, source)
            : table.sheet.getValue(source, cross);
        if (occupied !== null && occupied !== undefined && occupied !== '')
          throw new Error(
            "This won't work because it would move cells in a table on your worksheet.",
          );
      }
    }
  }
}
