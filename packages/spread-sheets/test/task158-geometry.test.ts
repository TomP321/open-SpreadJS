// @vitest-environment jsdom
/*
 * TASK 158 — `Worksheet.getCellRect` trial parity. Black-box measurements of the
 * 19.2.5 trial (`.probe/t158/probe-geom*.js` against the designer-compare frames)
 * show the public rectangle is computed from the CURRENT layout — headers, spans,
 * frozen bands, scroll offset and hidden items — scaled by the sheet zoom (headers
 * included), and comes back all-undefined when the cell has no laid-out position
 * (out of range, scrolled past the band start, or below/right of the viewport).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook } = GC.Spread.Sheets;
const SS = GC.Spread.Sheets;

import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

stubCanvas2d();

function attached(width = 500, height = 320) {
  const host = document.createElement('div');
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: width },
    clientHeight: { configurable: true, value: height },
  });
  document.body.append(host);
  const wb = new Workbook(host);
  const sheet = wb.getActiveSheet();
  const view = wb._renderer();
  if (view) {
    Object.defineProperties(view.root, {
      clientWidth: { configurable: true, value: width },
      clientHeight: { configurable: true, value: height },
    });
    view.layout();
  }
  return { wb, sheet, view, host };
}

const rect = (r: {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}) => [r.x, r.y, r.width, r.height];

describe('getCellRect matches the trial (TASK 158)', () => {
  it('answers layout-space coordinates: row header 40 px, column header 20 px', () => {
    const { sheet } = attached();
    expect(rect(sheet.getCellRect(0, 0))).toEqual([40, 20, 62, 20]);
    expect(rect(sheet.getCellRect(2, 2))).toEqual([40 + 124, 20 + 40, 62, 20]);
  });

  it('scales the whole rectangle — headers included — by the sheet zoom, synchronously', () => {
    const { sheet } = attached();
    sheet.zoom(2);
    expect(rect(sheet.getCellRect(2, 2))).toEqual([328, 120, 124, 40]);
    sheet.zoom(1.5);
    expect(rect(sheet.getCellRect(3, 3))).toEqual([339, 120, 93, 30]);
    sheet.zoom(1);
    expect(rect(sheet.getCellRect(3, 3))).toEqual([40 + 186, 20 + 60, 62, 20]);
  });

  it('reflects scrolling: the cell placed at the top lands under the header, scrolled-past cells answer undefined', () => {
    const { sheet, view } = attached();
    for (let i = 0; i < 30; i++) sheet.setValue(i, 0, i);
    sheet.showRow(8, SS.VerticalPosition.top);
    expect(rect(sheet.getCellRect(8, 0))).toEqual([40, 20, 62, 20]);
    expect(rect(sheet.getCellRect(10, 0))).toEqual([40, 60, 62, 20]);
    expect(rect(sheet.getCellRect(4, 0))).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
    expect(sheet.getCellRect(4, 0).x).toBeUndefined();
    void view;
  });

  it('combined scroll + zoom scales the scrolled viewport position (trial probe scrolledZoom)', () => {
    const { sheet } = attached();
    for (let i = 0; i < 30; i++) sheet.setValue(i, 0, i);
    sheet.showRow(8, SS.VerticalPosition.top);
    sheet.showColumn(4, SS.HorizontalPosition.left);
    sheet.zoom(2);
    expect(rect(sheet.getCellRect(8, 4))).toEqual([80, 40, 124, 40]);
    expect(rect(sheet.getCellRect(8, 6))).toEqual([328, 40, 124, 40]);
    expect(rect(sheet.getCellRect(10, 4))).toEqual([80, 120, 124, 40]);
    sheet.zoom(1);
  });

  it('frozen bands keep their rows pinned and re-anchor the scrolled band like the trial', () => {
    const { sheet } = attached();
    for (let i = 0; i < 40; i++) sheet.setValue(i, 0, i);
    sheet.showRow(10, SS.VerticalPosition.top);
    expect(rect(sheet.getCellRect(10, 0))).toEqual([40, 20, 62, 20]);
    sheet.frozenRowCount(1); // growing pins the band top row right below the frozen row
    expect(rect(sheet.getCellRect(0, 0))).toEqual([40, 20, 62, 20]);
    expect(rect(sheet.getCellRect(10, 0))).toEqual([40, 40, 62, 20]);
    expect(rect(sheet.getCellRect(1, 0))).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
    sheet.frozenRowCount(0); // shrinking scrolls the released row in and resets the offset
    expect(rect(sheet.getCellRect(5, 0))).toEqual([40, 120, 62, 20]);
    expect(rect(sheet.getCellRect(10, 0))).toEqual([40, 220, 62, 20]);
  });

  it('hidden rows keep a laid-out position with zero height (trial `hidden` probe)', () => {
    const { sheet } = attached();
    sheet.setRowVisible(2, false);
    expect(rect(sheet.getCellRect(2, 0))).toEqual([40, 60, 62, 0]);
    sheet.zoom(2);
    expect(rect(sheet.getCellRect(2, 0))).toEqual([80, 120, 124, 0]);
    sheet.zoom(1);
    sheet.setRowVisible(2, true);
  });

  it('cells outside the range, or below/right of the viewport, answer all-undefined', () => {
    const { sheet } = attached();
    expect(rect(sheet.getCellRect(-1, -1))).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
    expect(rect(sheet.getCellRect(999999, 0))).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
    expect(rect(sheet.getCellRect(0, 9999))).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
    expect(rect(sheet.getCellRect(50, 0))).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
    ]); // below the 320 px viewport
    expect(rect(sheet.getCellRect(5, 20))).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
    ]); // right of the 500 px viewport
  });

  it('resolves merged cells to the whole span rectangle (trial `span` probe)', () => {
    const { sheet } = attached();
    sheet.addSpan(3, 3, 2, 2);
    const full = [40 + 186, 20 + 60, 124, 40];
    expect(rect(sheet.getCellRect(3, 3))).toEqual(full);
    expect(rect(sheet.getCellRect(4, 4))).toEqual(full);
    sheet.removeSpan(3, 3);
  });

  it('accepts the trial viewport-index signature: only the main viewport (1,1) answers, others are undefined', () => {
    const { sheet } = attached();
    expect(rect(sheet.getCellRect(1, 1, 1, 1))).toEqual(
      rect(sheet.getCellRect(1, 1)),
    );
    expect(rect(sheet.getCellRect(1, 1, 0, 0))).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
    expect(rect(sheet.getCellRect(1, 1, SS.SheetArea.viewport))).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
    sheet.frozenRowCount(3);
    expect(rect(sheet.getCellRect(10, 5, 2, 2))).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
    sheet.frozenRowCount(0);
  });

  it('answers all-undefined for a NON-active sheet (trial: layout of the painted sheet only)', () => {
    const { wb } = attached();
    wb.addSheet(1);
    const other = wb.getSheet(1);
    other.setValue(0, 0, 1);
    expect(rect(other.getCellRect(0, 0))).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
    wb.setActiveSheetIndex(1);
    expect(rect(other.getCellRect(0, 0))).toEqual([40, 20, 62, 20]);
  });

  it('setActiveSheet matches the trial: activates by name, ignores object and index', () => {
    const { wb } = attached();
    wb.addSheet(1);
    const other = wb.getSheet(1);
    other.name('Other');
    wb.setActiveSheet(other as unknown as string);
    expect(wb.getActiveSheet().name()).not.toBe('Other');
    wb.setActiveSheet(1 as unknown as string);
    expect(wb.getActiveSheet().name()).not.toBe('Other');
    wb.setActiveSheet('Other');
    expect(wb.getActiveSheet().name()).toBe('Other');
  });
});
