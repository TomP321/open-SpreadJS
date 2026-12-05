import type { CalcEngine } from './engine.ts';
import type { Worksheet } from '../worksheet.ts';
import { AreaRef } from './values.ts';

export function detachSpillCell(
  engine: CalcEngine,
  sheet: Worksheet,
  row: number,
  col: number,
  keepValue: boolean,
): void {
  if (!engine.spillOwners.size) return;
  const key = engine.key(sheet, row, col);
  const owner = engine.spillOwners.get(key);
  if (!owner) return;
  engine.spillOwners.delete(key);
  const cell = engine.formulas.get(owner);
  if (cell?.spill) {
    const oldValue = engine.getCellValue(sheet, row, col);
    cell.spill = {
      ...cell.spill,
      cells: cell.spill.cells.filter(
        (item) => item.row !== row || item.col !== col,
      ),
    };
    if (!keepValue && oldValue !== null)
      engine.pending.push({ sheet, row, col });
    if (oldValue !== null) engine.spillTouched.add(key);
  }
  engine.pending.push({ sheet, row, col });
}

export function getSpillRange(
  engine: CalcEngine,
  sheet: Worksheet,
  row: number,
  col: number,
): AreaRef | undefined {
  const cell = engine.formulas.get(engine.key(sheet, row, col));
  if (!cell?.spill) return undefined;
  return {
    sheet,
    r1: cell.row,
    c1: cell.col,
    r2: cell.row + cell.spill.rowCount - 1,
    c2: cell.col + cell.spill.colCount - 1,
  };
}
