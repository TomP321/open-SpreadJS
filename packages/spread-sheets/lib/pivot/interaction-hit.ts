import type { PivotTable } from './pivot-table.ts';
import type { LayoutCell } from './layout.ts';
import { PivotTableFieldType } from './types.ts';

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface PivotView {
  sheet?: object;
  cellRect(row: number, col: number): Rect;
  root: HTMLElement;
  clientWidth?: number;
  width: number;
}

export interface InteractionPatched {
  view: PivotView & {
    sheet?: { pivotTables?: { _list(): PivotTable[] } } & object;
  };
  point(event: MouseEvent): { x: number; y: number };
}

interface PivotHit {
  table: PivotTable;
  cell: LayoutCell;
  rect: Rect;
  kind: 'drill' | 'filter';
}

/** Hit math must match the drawing geometry in hooks.ts. */
export function pivotHit(
  self: InteractionPatched,
  x: number,
  y: number,
): PivotHit | null {
  const manager = self.view.sheet?.pivotTables;
  if (!manager?._list) return null;
  for (const table of manager._list()) {
    const anchor = table._position();
    for (const cell of table._layoutCells()) {
      if (!cell.filterButton && cell.expand === undefined) continue;
      const rect = self.view.cellRect(
        anchor.row + cell.row,
        anchor.col + cell.col,
      );
      if (cell.expand !== undefined) {
        const bx = rect.x + (cell.drillOffset ?? 11);
        const by = rect.y + rect.height / 2 - 4;
        if (x >= bx - 2 && x <= bx + 11 && y >= by - 2 && y <= by + 11)
          return { table, cell, rect, kind: 'drill' };
      }
      if (cell.filterButton && rect.width >= 6 && rect.height >= 6) {
        const boxWidth = Math.min(14, Math.max(9, rect.width - 8));
        const boxHeight = Math.min(14, Math.max(9, rect.height - 6));
        const value = readCell(
          self,
          anchor.row + cell.row,
          anchor.col + cell.col,
        );
        const width = String(value ?? '').length * 7;
        const after = Math.max(
          rect.x + 4,
          Math.min(
            rect.x + Math.min(width + 7, rect.width - 17),
            rect.x + rect.width - 17,
          ),
        );
        const by = Math.round(rect.y + (rect.height - boxHeight) / 2);
        if (
          x >= after &&
          x <= after + boxWidth &&
          y >= by &&
          y <= by + boxHeight
        )
          return { table, cell, rect, kind: 'filter' };
      }
    }
  }
  return null;
}

function readCell(self: InteractionPatched, row: number, col: number): unknown {
  // The interaction view is structural; its sheet can expose the optional value reader.
  const sheet = self.view.sheet as
    { getValue?(r: number, c: number): unknown } | undefined;
  try {
    return sheet?.getValue?.(row, col);
  } catch {
    return undefined;
  }
}

/** The filter-field name a header button belongs to. */
export function fieldForButtonCell(
  table: PivotTable,
  cell: LayoutCell,
): string | null {
  const fields = table.getFieldsByArea();
  const rowFields = fields.filter(
    (f) => f.pivotArea === PivotTableFieldType.rowField,
  );
  const colFields = fields.filter(
    (f) => f.pivotArea === PivotTableFieldType.columnField,
  );
  const pageFields = fields.filter(
    (f) => f.pivotArea === PivotTableFieldType.filterField,
  );
  if (cell.kind === 'pageValue') return pageFields[0]?.fieldName ?? null;
  if (cell.kind === 'colHeader')
    return (
      colFields[cell.level ?? 0]?.fieldName ?? colFields[0]?.fieldName ?? null
    );
  if (cell.kind === 'corner')
    return rowFields[rowFields.length - 1]?.fieldName ?? null;
  return null;
}

export function pivotHitValue(
  tables: PivotTable[],
  self: InteractionPatched,
  x: number,
  y: number,
): { table: PivotTable; r: number; c: number } | null {
  for (const table of tables) {
    const anchor = table._position();
    for (const cell of table._layoutCells()) {
      if (!cell.node) continue;
      if (
        cell.kind !== 'value' &&
        cell.kind !== 'subtotalValue' &&
        cell.kind !== 'grandValue'
      )
        continue;
      const rect = self.view.cellRect(
        anchor.row + cell.row,
        anchor.col + cell.col,
      );
      if (
        x >= rect.x &&
        x <= rect.x + rect.width &&
        y >= rect.y &&
        y <= rect.y + rect.height
      )
        return { table, r: anchor.row + cell.row, c: anchor.col + cell.col };
    }
  }
  return null;
}
