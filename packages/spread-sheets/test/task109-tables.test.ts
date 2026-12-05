/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 109 (core): table styles join the actual-style cascade
 * (`sheet.tables._hasAny()` → `_tableStyleAt` level in `getActualStyle`). The view
 * caches resolved styles per cell, so every table add/remove/flag change must
 * invalidate the sheet LAYOUT (which clears the resolved-style cache) — a plain
 * repaint would keep painting the pre-table styles and the bands/white header text
 * would never appear (measured live in apps/designer-compare 2026-11-24).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

function makeSheet(): { sheet: any; layoutCalls: number[] } {
  const workbook = new GC.Spread.Sheets.Workbook();
  const sheet = workbook.getActiveSheet() as any;
  const layoutCalls: number[] = [];
  sheet.batch.onInvalidate = (layout: boolean) => {
    layoutCalls.push(layout ? 1 : 0);
  };
  sheet.setValue(0, 0, 'Q');
  sheet.setValue(0, 1, 'Region');
  sheet.setValue(1, 0, 5);
  sheet.setValue(1, 1, 7);
  return { sheet, layoutCalls };
}

describe('TASK 109 table changes invalidate the resolved-style cache', () => {
  it('tables.add invalidates with the LAYOUT flag so the view drops cached styles', () => {
    const { sheet, layoutCalls } = makeSheet();
    sheet.tables.add('Table1', 0, 0, 2, 2, 'medium2');
    expect(layoutCalls.some((layout) => layout === 1)).toBe(true);
    expect(sheet.getActualStyle(1, 1).backColor).toBe('#dce7f1'); // banded first data row
  });

  it('flag changes (bandRows, showFooter) re-invalidate the layout', () => {
    const { sheet, layoutCalls } = makeSheet();
    const table = sheet.tables.add('Table1', 0, 0, 2, 2, 'medium2') as any;
    expect(sheet.getActualStyle(1, 1).backColor).toBe('#dce7f1');
    table.bandRows(false);
    expect(sheet.getActualStyle(1, 1).backColor).toBeUndefined();
    table.bandRows(true);
    expect(sheet.getActualStyle(1, 1).backColor).toBe('#dce7f1');
    expect(
      layoutCalls.filter((layout) => layout === 1).length,
    ).toBeGreaterThanOrEqual(3);
  });

  it('tables.remove invalidates too, so the pre-conversion styles come back', () => {
    const { sheet, layoutCalls } = makeSheet();
    sheet.tables.add('Table1', 0, 0, 2, 2, 'medium2');
    expect(sheet.getActualStyle(1, 1).backColor).toBe('#dce7f1');
    sheet.tables.remove('Table1');
    expect(sheet.getActualStyle(1, 1).backColor).toBeUndefined();
    expect(layoutCalls.some((layout) => layout === 1)).toBe(true);
  });
});
