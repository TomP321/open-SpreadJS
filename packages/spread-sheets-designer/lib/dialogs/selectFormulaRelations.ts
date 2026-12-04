import { recordView, type Worksheet } from '../core-internals.ts';
import type { SheetSelectionResult } from './special-selection-ranges.ts';
import type { Bounds } from '../data-engine.ts';
import type { GoToSpecialData } from './go-to-special-data.ts';

export function selectFormulaRelations(sheet: Worksheet, data: GoToSpecialData, activeRow: number, activeCol: number): SheetSelectionResult | null {
  const read = data.option === 'precedents' ? 'getPrecedents' : 'getDependents';
  const get = recordView(sheet)[read] as ((row: number, col: number) => { row: number; col: number; rowCount?: number; colCount?: number; sheetName?: string }[]) | undefined;
  if (!get) return null;
  const all = data.level === 'all';
  const result: Bounds[] = [];
  const seen = new Set<string>();
  let frontier = [{ row: activeRow, col: activeCol }];
  let depth = 0;
  while (frontier.length && (all || depth < 1)) {
    const next: { row: number; col: number }[] = [];
    for (const cell of frontier) {
      for (const info of get.call(sheet, cell.row, cell.col) ?? []) {
        const key = `${info.row}:${info.col}`;
        if (seen.has(key)) continue;
        seen.add(key);
        result.push({ row: info.row, col: info.col, rowCount: info.rowCount ?? 1, colCount: info.colCount ?? 1 });
        next.push({ row: info.row, col: info.col });
      }
    }
    frontier = next;
    depth++;
  }
  return result.length ? { ranges: result, active: result[0]! } : null;
}
