import type { CommandOptions } from './commands.ts';
import { ReportSheet } from './report/index.ts';
import { sheetAt, isRange } from './command-context.ts';

export function reportAt(
  context: unknown,
  options: CommandOptions,
): ReportSheet | undefined {
  const sheet = sheetAt(context, options);
  return sheet instanceof ReportSheet ? sheet : undefined;
}

/** Existing record cells of a report inside the command's `selections` (whole sheet when absent). */
export function reportSelectionCells(
  sheet: ReportSheet,
  selections: unknown,
): [number, number][] {
  const rects: [number, number, number, number][] | undefined = Array.isArray(
    selections,
  )
    ? selections
        .filter(isRange)
        .map((r) => [
          r.row,
          r.col,
          Math.max(1, r.rowCount),
          Math.max(1, r.colCount),
        ])
    : undefined;
  const out: [number, number][] = [];
  for (const [row, col] of sheet._recordCells())
    if (
      !rects ||
      rects.some(
        ([r, c, rc, cc]) =>
          row >= r && row < r + rc && col >= c && col < c + cc,
      )
    )
      out.push([row, col]);
  return out;
}

/** Collapses/expands every group instance in the selections; records the touched cells for undo. */
export function reportSetCollapseAll(
  context: unknown,
  options: CommandOptions,
  isUndo: boolean | undefined,
  collapse: boolean,
): boolean {
  const sheet = reportAt(context, options);
  if (!sheet) return false;
  if (isUndo) {
    // Replay reads the saved command-specific state from the open options record.
    for (const [row, col] of (options._touched as [number, number][]) || [])
      if (sheet.getCollapseState(row, col) === collapse)
        sheet.toggleCollapseState(
          row,
          col,
          collapse ? 'Expanded' : 'Collapsed',
        );
    return true;
  }
  const rects: [number, number, number, number][] | undefined = Array.isArray(
    options.selections,
  )
    ? options.selections
        .filter(isRange)
        .map((r) => [
          r.row,
          r.col,
          Math.max(1, r.rowCount),
          Math.max(1, r.colCount),
        ])
    : undefined;
  const touched: [number, number][] = [];
  for (const [row, col] of sheet._groupInstances()) {
    if (
      rects &&
      !rects.some(
        ([r, c, rc, cc]) =>
          row >= r && row < r + rc && col >= c && col < c + cc,
      )
    )
      continue;
    if (sheet.getCollapseState(row, col) === collapse) continue;
    sheet.toggleCollapseState(row, col, collapse ? 'Collapsed' : 'Expanded');
    touched.push([row, col]);
  }
  options._touched = touched;
  return true;
}
