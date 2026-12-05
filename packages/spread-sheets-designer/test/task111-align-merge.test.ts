/* eslint-disable @typescript-eslint/no-explicit-any */
// @vitest-environment node
/* TASK 111 #1 (Format Cells > Alignment): the trial's "Merge cells" box works like the
 * `mergeCells` ribbon command — it writes ONLY the span (no hAlign), and on a single-cell
 * selection it writes nothing at all (probed live on the trial 2026-11: applying Merge cells
 * to one cell leaves the style JSON without hAlign). Un-checking removes the spans. */
import { beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { applyFormatCells } from '../lib/commands/style-actions.ts';

interface DesignerStub {
  getWorkbook(): unknown;
  invalidate(): void;
}

describe('Format Cells Merge cells (trial semantics)', () => {
  let sheet: any, d: DesignerStub;
  const spans = () =>
    (sheet.getSpans(new GC.Spread.Sheets.Range(0, 0, 100, 30)) || []).map(
      (s: any) => [s.row, s.col, s.rowCount, s.colCount],
    );

  beforeEach(() => {
    const workbook = new GC.Spread.Sheets.Workbook();
    sheet = workbook.getActiveSheet();
    d = { getWorkbook: () => workbook, invalidate: () => undefined };
  });

  it('writes the span only (no hAlign) on a multi-cell selection', () => {
    sheet.setSelection(6, 1, 2, 2);
    applyFormatCells(d as never, { mergeCells: true });
    expect(spans()).toEqual([[6, 1, 2, 2]]);
    expect(sheet.getStyle(6, 1)).toBeFalsy();
  });

  it('writes nothing on a single-cell selection, like the trial', () => {
    sheet.setSelection(7, 2, 1, 1);
    applyFormatCells(d as never, { mergeCells: true });
    expect(spans()).toEqual([]);
    expect(sheet.getStyle(7, 2)).toBeFalsy();
  });

  it('un-checking removes the spans', () => {
    sheet.setSelection(6, 1, 2, 2);
    applyFormatCells(d as never, { mergeCells: true });
    expect(spans()).toEqual([[6, 1, 2, 2]]);
    applyFormatCells(d as never, { mergeCells: false });
    expect(spans()).toEqual([]);
  });
});
