/*
 * TASK 108 item 1 (backstage round-trip): a workbook whose JSON carries shared
 * formula references (`formula:{si:n}` + `sharedFormulas` — the shape both the
 * trial and our core produce after repeated `setFormula`s, and the shape the
 * trial's own xlsx exports import into) must export to XLSX instead of failing
 * with `Incorrect file format.`, and the written file must re-import with the
 * same per-cell formulas. Probed against the official backstage on
 * apps/designer-compare `?side=official` (shared f/t="shared" parts in its
 * export), then fixed here.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { install } from '../lib/install.ts';

install(GC as unknown as Parameters<typeof install>[0]);

async function blobToBytes(blob: Blob): Promise<Uint8Array> {
  return new Uint8Array(await blob.arrayBuffer());
}

describe('TASK 108 shared-formula export', () => {
  it('exports a workbook whose JSON stores {si} formula references', async () => {
    const wb = new GC.Spread.Sheets.Workbook();
    const sheet = wb.getActiveSheet();
    // Designer build serialisation groups equal relative formulas (the backstage runs in this mode).
    (
      GC.Spread.Sheets as unknown as {
        _setDesignerSerialization?: (on: boolean) => void;
      }
    )._setDesignerSerialization?.(true);
    for (let r = 1; r <= 4; r++)
      for (let c = 1; c <= 5; c++) sheet.setValue(r, c, r * 10 + c);
    for (let r = 1; r <= 4; r++)
      sheet.setFormula(r, 6, `=SUM(B${r + 1}:E${r + 1})`);
    const json = wb.toJSON() as Record<string, unknown>;
    const sheets = json.sheets as Record<string, Record<string, unknown>>;
    const s0 = Object.values(sheets)[0];
    // Precondition (trial parity): repeated relative setFormula groups into {si} refs.
    expect(
      s0.sharedFormulas,
      'core should group the column of SUM formulas as shared',
    ).toBeTruthy();
    const data = s0.data as Record<
      string,
      Record<string, Record<string, { formula?: unknown }>>
    >;
    const refCell = data.dataTable['2']['6'];
    expect(
      typeof refCell.formula,
      'grouped cells serialize as {si} references',
    ).not.toBe('string');
    // Export must not fail (it used to throw inside writeXlsx on the object formula).
    const blob = await new Promise<Blob>((resolve, reject) =>
      wb.export(resolve, reject, { fileType: 0 }),
    );
    expect((await blobToBytes(blob)).subarray(0, 2)).toEqual(
      new Uint8Array([0x50, 0x4b]),
    );
    // Re-import: every group cell keeps its own shifted formula and right value.
    const wb2 = new GC.Spread.Sheets.Workbook();
    // The backstage Open dialog hands `import` a File; wrap the exported blob the same way.
    const file = new File([blob], 'shared-formulas.xlsx');
    await new Promise<void>((resolve, reject) =>
      wb2.import(file, () => resolve(), reject, { fileType: 0 }),
    );
    const s2 = wb2.getActiveSheet();
    for (let r = 1; r <= 4; r++) {
      expect(s2.getFormula(r, 6), `formula at row ${r}`).toBe(
        `SUM(B${r + 1}:E${r + 1})`,
      );
    }
    wb2.calculate();
    // r=1 row values are 11..15; B2:E2 = 11+12+13+14.
    expect(s2.getValue(1, 6)).toBe(11 + 12 + 13 + 14);
    (
      GC.Spread.Sheets as unknown as {
        _setDesignerSerialization?: (on: boolean) => void;
      }
    )._setDesignerSerialization?.(false);
  });
});
