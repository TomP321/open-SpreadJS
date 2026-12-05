/**
 * TASK 159 — the trial core CANONICALIZES a custom name's formula when it is stored.
 * Reference: live trial probe `.probe/t159/w8-trial-nameform.json` (`addCustomName` then
 * `toJSON().names` on the official 19.2.5): typed `f159!a1` is stored/serialized as `'F159'!A1`
 * (a cell-reference-like sheet name is QUOTED and UPPER-CASED, cell refs upper-case, function
 * names upper-case, spaces collapse, a leading `=` is dropped); `sheet1!B2` keeps its typed
 * spelling (`sheet1` is not cell-reference-like); workbook-scoped bare refs serialize with the
 * trial's dangling `!`; `NameInfo.set` canonicalizes the same way.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

function storedText(info: { _formulaText(): string } | null): string {
  return info ? info._formulaText() : 'none';
}

describe('TASK 159 custom-name formula canonicalization (trial parity)', () => {
  it('addCustomName stores and serializes the canonical form (trial WB_1..WB_9 matrix)', () => {
    const wb = new GC.Spread.Sheets.Workbook(undefined, { sheetCount: 1 });
    wb.getSheet(0).name('F159');
    const cases: [string, string, string, string][] = [
      // [name, typed, stored text (trial grid), toJSON formula (trial json)]
      ['WB_1', 'f159!a1', "'F159'!A1", "'F159'!A1"],
      ['WB_2', 'F159!A1:B2', "'F159'!A1:B2", "'F159'!A1:B2"],
      ['WB_3', "='F159'!$A$1", "'F159'!$A$1", "'F159'!$A$1"],
      [
        'WB_4',
        'sum(F159!A1:A2)+sheet1!B2',
        "SUM('F159'!A1:A2)+sheet1!B2",
        "SUM('F159'!A1:A2)+sheet1!B2",
      ],
      ['WB_5', 'Sheet1! A1', 'Sheet1!A1', 'Sheet1!A1'],
      ['WB_6', '42', '42', '42'],
      ['WB_7', 'A1:B2', 'A1:B2', '!A1:B2'],
      ['WB_8', 'F159!$A$1', "'F159'!$A$1", "'F159'!$A$1"],
      ['WB_9', 'G1:G5', 'G1:G5', '!G1:G5'],
    ];
    for (const [name, typed, stored, json] of cases) {
      wb.addCustomName(name, typed, 0, 0);
      expect(storedText(wb.getCustomName(name) as never), name).toBe(stored);
      const entry = (
        (wb.toJSON().names ?? []) as { name: string; formula: string }[]
      ).find((n) => n.name === name);
      expect(entry?.formula, name).toBe(json);
    }
  });

  it('a worksheet-scoped name keeps the TASK 134 own-prefix rule and serializes quoted like the trial', () => {
    const wb = new GC.Spread.Sheets.Workbook(undefined, { sheetCount: 1 });
    const sheet = wb.getSheet(0);
    sheet.name('F159');
    sheet.addCustomName('SS_1', 'f159!a1', 0, 0);
    const list = (
      Array.isArray(wb.toJSON().sheets)
        ? wb.toJSON().sheets
        : Object.values(wb.toJSON().sheets ?? {})
    ) as { name?: string; names?: { name: string; formula: string }[] }[];
    const sj = list.find((x) => x.name === 'F159');
    expect(sj?.names?.[0]?.formula).toBe("'F159'!A1");
  });

  it('NameInfo.set canonicalizes like addCustomName (trial edit path)', () => {
    const wb = new GC.Spread.Sheets.Workbook(undefined, { sheetCount: 1 });
    wb.getSheet(0).name('F159');
    wb.addCustomName('Edit_Me', 'F159!$A$1', 0, 0);
    const info = wb.getCustomName('Edit_Me')!;
    info.set(undefined, "='F159'!$A$2");
    expect(storedText(info as never)).toBe("'F159'!$A$2");
  });

  it('a sheet qualifier takes the real sheet spelling; a non-matching one keeps its typed case (trial probe .probe/f159/nm.mjs)', () => {
    const wb = new GC.Spread.Sheets.Workbook(undefined, { sheetCount: 1 });
    for (const n of ['Foo', 'c1', 'Total']) {
      wb.addSheet(wb.getSheetCount());
      wb.getSheet(wb.getSheetCount() - 1).name(n);
    }
    // trial: foo!a1 -> Foo!A1, FOO!A1 -> Foo!A1, c1!a1 -> 'c1'!A1 (lower case kept), total!a1 -> Total!A1, sheet1!a1 -> sheet1!A1 (no such sheet: Sheet1 was renamed? kept typed)
    const cases: [string, string, string][] = [
      ['NX_1', 'foo!a1', 'Foo!A1'],
      ['NX_2', 'FOO!A1', 'Foo!A1'],
      ['NX_3', 'c1!a1', "'c1'!A1"],
      ['NX_4', 'total!a1', 'Total!A1'],
    ];
    for (const [name, typed, expected] of cases) {
      wb.addCustomName(name, typed, 0, 0);
      const entry = (
        (wb.toJSON().names ?? []) as { name: string; formula: string }[]
      ).find((n) => n.name === name);
      expect(entry?.formula, typed).toBe(expected);
    }
  });
});
