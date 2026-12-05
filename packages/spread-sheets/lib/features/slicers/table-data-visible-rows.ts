import { asRecord } from '../../object-access.ts';
import type { TableSlicerData } from './table-data.ts';

export function tableVisibleRows(
  data: TableSlicerData,
  filter: NonNullable<ReturnType<TableSlicerData['rowFilter']>>,
  colIndex: number,
): Set<number> {
  const kept = new Set<number>();
  for (let row = 0; row < data.data.length; row++) {
    let ok = true;
    for (
      let columnIndex = 0;
      columnIndex < data.columnNames.length && ok;
      columnIndex++
    ) {
      if (columnIndex === colIndex) continue;
      const conditions = filter.getFilterItems(columnIndex) ?? [];
      if (!conditions.length) continue;
      const cell = asRecord(data.data[row]?.[columnIndex]);
      const text = String(cell?.text ?? cell?.value ?? '').toLowerCase();
      ok = conditions.some(
        (condition) =>
          String(condition.toJSON().expected ?? '').toLowerCase() === text,
      );
    }
    if (ok) kept.add(row);
  }
  return kept;
}
