import { SheetArea, VIEW } from './sheet-style-area.ts';
import type { Worksheet } from './worksheet.ts';
import { cellTypeFromJSON, defaultCellType } from './features/cell-types.ts';

export function getCellType(
  sheet: Worksheet,
  row: number,
  col: number,
  area = VIEW,
): unknown {
  const stored = sheet.getActualStyle(row, col, area).cellType;
  if (!stored) {
    // TASK 132 (trial `t132-b6`): a `bindColumns` cellType is the column's editor —
    // getCellType answers it for every row of the bound column.
    if (area === SheetArea.viewport && col >= 0) {
      const binding = sheet.boundColumns.get(col);
      if (binding?.cellType) return binding.cellType;
    }
    return (sheet.cachedDefaultCellType ??= defaultCellType());
  }
  if (
    typeof stored === 'object' &&
    stored &&
    typeof (stored as { typeName?: unknown }).typeName === 'string'
  )
    return cellTypeFromJSON(stored) ?? defaultCellType();
  return stored;
}

export function setCellType(
  sheet: Worksheet,
  row: number,
  col: number,
  value: unknown,
  area = VIEW,
): void {
  sheet._setStyleProperty(row, col, 'cellType', value ?? undefined, area);
}
