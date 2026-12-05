/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 111 (core): the wholeTable borderTop/borderBottom of a table theme bound the *visible*
 * table only. Black-box probes on the official trial (Light3, Accent2 thin borders):
 *  - header shown  → header row carries the top border; first data row has none;
 *  - header hidden → first data row carries the top border;
 *  - footer hidden → last data row carries the bottom border;
 *  - footer shown  → the footer row carries it, last data row has none.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

function tableSheet(): any {
  const workbook = new GC.Spread.Sheets.Workbook();
  const sheet = workbook.getActiveSheet() as any;
  sheet.setArray(0, 0, [
    ['A', 'B'],
    [1, 2],
    [3, 4],
    [5, 6],
  ]);
  return sheet;
}
const up = (v: any) => (v ? { style: v.style, color: String(v.color) } : null);
// Placement is the behavior under test (colors are asserted live against the trial).
const topOf = (t: any) => ({
  style: Number(
    (t.style().toJSON() as any).wholeTableStyle?.borderTop?.style ?? 0,
  ),
});

describe('TASK 111 whole-table border placement', () => {
  it('header shown: top border on the header row only, not on the first data row', () => {
    const sheet = tableSheet();
    const t = sheet.tables.add('T111A', 0, 0, 4, 2, 'light3');
    expect(up(sheet.getActualStyle(0, 0).borderTop)).toMatchObject(topOf(t));
    expect(sheet.getActualStyle(0, 0).borderTop.color).toBeTruthy();
    expect(sheet.getActualStyle(1, 0).borderTop).toBeFalsy();
  });

  it('header hidden: the top border moves to the first data row', () => {
    const sheet = tableSheet();
    const t = sheet.tables.add('T111B', 0, 0, 4, 2, 'light3');
    t.showHeader(false);
    expect(sheet.getActualStyle(0, 0).borderTop).toBeFalsy();
    expect(up(sheet.getActualStyle(1, 0).borderTop)).toMatchObject(topOf(t));
  });

  it('footer shown: the bottom border moves from the last data row to the footer row', () => {
    const sheet = tableSheet();
    const t = sheet.tables.add('T111C', 0, 0, 4, 2, 'light3');
    expect(up(sheet.getActualStyle(3, 0).borderBottom)).toMatchObject({
      style: Number(
        (t.style().toJSON() as any).wholeTableStyle.borderBottom.style,
      ),
    });
    t.showFooter(true);
    expect(sheet.getActualStyle(3, 0).borderBottom).toBeFalsy();
    expect(up(sheet.getActualStyle(4, 0).borderBottom)).toMatchObject({
      style: 1,
    });
  });
});
