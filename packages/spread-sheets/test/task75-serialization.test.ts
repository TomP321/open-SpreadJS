/* TASK 75 r3: core serialisation parity findings from the Designer command sweep
 * (apps/designer-compare, both sides). */
import { describe, expect, it } from 'vitest';
import type { JsonRecord } from '../lib/serialization.ts';
import { Worksheet } from '../lib/worksheet.ts';
import { Workbook } from '../lib/workbook.ts';

describe('TASK 75 outline + autofit serialisation', () => {
  it('does not serialise `visible:false` for rows hidden only by an outline collapse', () => {
    // Trial (Hide Detail probe): the group's rows carry viewCollapsed; the trial does NOT
    // write rows[].visible for them — loading restores visibility from the outline.
    const sheet = new Worksheet('Data');
    sheet.rowOutlines.group(1, 2);
    const info = sheet.rowOutlines.find(2, 0);
    expect(info).not.toBeNull();
    sheet.rowOutlines.expandGroup(info!, false); // the Hide Detail mechanics
    const node = sheet.toJSON();
    expect((node.rowOutlines as { items: unknown[] }).items.length).toBe(4);
    expect(node.rows).toBeUndefined();
    expect(sheet.getRowVisible(1)).toBe(false);
    // A row the USER hid keeps its explicit record even inside a collapsed group.
    sheet.setRowVisible(3, false);
    const node2 = sheet.toJSON();
    expect((node2.rows as unknown[])[3]).toMatchObject({ visible: false });
  });

  it('loads a collapsed outline and restores the hidden rows', () => {
    const sheet = new Worksheet('Data');
    sheet.rowOutlines.group(1, 2);
    sheet.rowOutlines.expandGroup(sheet.rowOutlines.find(2, 0)!, false);
    const json = JSON.parse(JSON.stringify(sheet.toJSON()));
    const copy = new Worksheet('Data');
    copy.fromJSON(json);
    expect(copy.getRowVisible(1)).toBe(false);
    expect(copy.getRowVisible(2)).toBe(false);
    expect(copy.getRowVisible(0)).toBe(true);
  });

  it('_touchSummaryMarker materialises the Show-Detail marker like the trial', () => {
    // Trial (Show Detail probe on a fresh group): items gains {level:-1, collapsed:false}
    // on the summary side; the public expand APIs must keep not creating it.
    const sheet = new Worksheet('Data');
    sheet.rowOutlines.group(1, 2);
    const before = sheet.toJSON().rowOutlines as { items: unknown[] };
    expect(before.items.length).toBe(3);
    (
      sheet.rowOutlines as unknown as { _touchSummaryMarker(i: number): void }
    )._touchSummaryMarker(1);
    const after = sheet.toJSON().rowOutlines as {
      items: ({ level: number; collapsed: boolean } | null)[];
      itemsData?: { index: number; count: number; info: { level: number } }[];
    };
    expect(after.items.length).toBe(4);
    expect(after.items[3]).toMatchObject({ level: -1, collapsed: false });
    expect(after.itemsData).toEqual([
      { index: 1, count: 2, info: { level: 0, collapsed: false } },
      { index: 3, count: 1, info: { level: -1, collapsed: false } },
    ]);
  });

  it('AutoFit Row Height records the trial-fitted height for content rows (TASK 139 battery `g2.autoFitRow_cmd`: official dBase `rows [null,{size:21}]`, probe 21 px)', () => {
    // TASK 139 re-measured on the trial: a content row at default height DOES record — the
    // fitted 11 px-Calibri line is (fontBoundingBoxAscent+Descent)×lines+3 = 21 (probe calibration:
    // 9pt→17, 11pt→21, 12pt→22, 16pt→29, 20pt→35, 11pt 3 lines→57, 6 lines→111).
    const sheet = new Worksheet('Data');
    // jsdom has no canvas 2D; supply the text-measuring context autoFit needs.
    (
      sheet as unknown as { measureContext: () => CanvasRenderingContext2D }
    ).measureContext = () =>
      ({
        font: '',
        measureText: (text: string) => ({ width: String(text).length * 6 }),
      }) as unknown as CanvasRenderingContext2D;
    sheet.setValue(1, 1, 'plain');
    sheet.autoFitRow(1);
    const fitted = sheet.toJSON().rows as ({ size?: number } | null)[];
    expect(Number(fitted[1]?.size)).toBe(21);
    // A row without content keeps no explicit size (trial: an all-empty fit changes nothing).
    sheet.autoFitRow(5);
    const after = (sheet.toJSON().rows ?? []) as ({ size?: number } | null)[];
    expect(after[5] ?? null).toBeNull();
    // A tall content still records its grown height.
    sheet.setValue(1, 1, 'a\nb\nc\nd\ne\nf\ng\nh');
    sheet.autoFitRow(1);
    const rows = sheet.toJSON().rows as ({ size?: number } | null)[];
    expect(Number(rows[1]?.size)).toBeGreaterThan(20);
  });

  it('serialises a cached calculation error with the trial error identity', () => {
    // TASK 144 (battery `average`/`deleteSheetRows`): the Designer-build trial answers the
    // cached error cell as `{_code,_error,zYr:true}` — measured live, e.g.
    // `official={"_code":7,"_error":"#DIV/0!","zYr":true}` for `=AVERAGE()` over empties.
    // (The plain-build probe behind the old `{_calcError,_code}` expectation read a saved
    // FILE, where the trial keeps its own internal spelling; the live `toJSON()` is the contract.)
    const sheet = new Workbook().getActiveSheet();
    sheet.setFormula(0, 0, '=1/0');
    const node = sheet.toJSON();
    const table = (
      node.data as { dataTable: Record<string, Record<string, JsonRecord>> }
    ).dataTable;
    const value = table['0']['0'].value as JsonRecord;
    expect(table['0']['0'].formula).toBe('1/0');
    expect(Object.keys(value).sort()).toEqual(['_code', '_error', 'zYr']);
    expect(String(value._error)).toMatch(/DIV\/0!/);
    expect(value._code).toBe(7);
    expect(value.zYr).toBe(true);
    // Round-trip: loading the trial's shape gives an error cell back.
    const copy = new Worksheet('Data');
    copy.fromJSON(JSON.parse(JSON.stringify(node)));
    expect(String(copy.getValue(0, 0))).toMatch(/DIV\/0!/);
  });
});
