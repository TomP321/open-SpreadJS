import type { Worksheet } from '../core-internals.ts';
import type { Bounds } from './types.ts';

/** The formula text of a cell without its leading '=' ('' when it has none). */
export function cellFormula(
  sheet: Worksheet,
  row: number,
  col: number,
): string {
  const value =
    typeof sheet.getFormula === 'function' ? sheet.getFormula(row, col) : null;
  return typeof value === 'string' ? value.trim().replace(/^=/, '') : '';
}

export function mergeSpans(spans: [number, number][]): [number, number][] {
  const sorted = [...spans].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: [number, number][] = [];
  for (const span of sorted) {
    const last = merged[merged.length - 1];
    if (last && span[0] <= last[1] + 1) last[1] = Math.max(last[1], span[1]);
    else merged.push([span[0], span[1]]);
  }
  return merged;
}

export function spanIsFormulaRow(
  sheet: Worksheet,
  block: [number, number],
  region: Bounds,
): boolean {
  for (let r = block[0]; r <= block[1]; r++) {
    for (let c = region.col; c < region.col + region.colCount; c++) {
      if (hasFormulaInRegion(sheet, r, c, region)) return true;
    }
  }
  return false;
}

export function spanIsFormulaCol(
  sheet: Worksheet,
  block: [number, number],
  region: Bounds,
): boolean {
  for (let c = block[0]; c <= block[1]; c++) {
    for (let r = region.row; r < region.row + region.rowCount; r++) {
      if (hasFormulaInRegion(sheet, r, c, region)) return true;
    }
  }
  return false;
}

function hasFormulaInRegion(
  sheet: Worksheet,
  row: number,
  col: number,
  region: Bounds,
): boolean {
  if (col < region.col || col >= region.col + region.colCount) return false;
  const formula = sheet.getFormula(row, col);
  return typeof formula === 'string' && formula.trim().startsWith('=');
}
