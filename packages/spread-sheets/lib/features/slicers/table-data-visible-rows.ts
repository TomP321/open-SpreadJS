import type { TableSlicerData } from './table-data.ts';

export function tableVisibleRows(data: TableSlicerData, filter: NonNullable<ReturnType<TableSlicerData['rowFilter']>>, colIndex: number): Set<number> {
  const kept = new Set<number>();
  for (let row = 0; row < data.data.length; row++) {
    let ok = true;
    for (let c = 0; c < data.columnNames.length && ok; c++) {
      if (c === colIndex) continue;
      const conditions = filter.getFilterItems(c) ?? [];
      if (!conditions.length) continue;
      const cell = data.data[row]?.[c] as { text?: string; value?: unknown } | undefined;
      const text = String(cell?.text ?? cell?.value ?? '').toLowerCase();
      ok = conditions.some(condition =>
        String((condition.toJSON() as { expected?: unknown }).expected ?? '').toLowerCase() === text);
    }
    if (ok) kept.add(row);
  }
  return kept;
}
