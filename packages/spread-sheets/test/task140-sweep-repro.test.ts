// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 140 regression-sweep repros (battery keys cited in each test).
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const S = (GC as any).Spread.Sheets;

describe('TASK 140 sweep repros', () => {
  it('A: workbook-level R1C1 parses R1C1 formulas (battery p.r1c1wb)', () => {
    const wb = new S.Workbook();
    const sh = wb.getActiveSheet();
    wb.options.referenceStyle = S.ReferenceStyle.r1c1;
    sh.setValue(27, 0, 5);
    sh.setFormula(28, 0, '=R[-1]C[-1]+1');
    expect(String(sh.getValue(28, 0))).not.toBe('');
    wb.options.referenceStyle = S.ReferenceStyle.a1;
    wb.destroy();
  });

  it('B: a failed formula parse does not poison later row ops (battery p.deletecontrol)', () => {
    const wb = new S.Workbook();
    const sh = wb.getSheet(0);
    try {
      sh.setFormula(26, 0, '=R[-1]C[-1]+1');
    } catch {
      /* trial also throws in A1 mode */
    }
    sh.setValue(34, 0, 5);
    sh.setValue(35, 0, 6);
    sh.setValue(36, 0, 7);
    sh.deleteRows(34, 1);
    expect(sh.getValue(34, 0)).toBe(6);
    wb.destroy();
  });

  it('C: setArrayFormula after an R1C1 parse failure works (battery p.arraydelete2)', () => {
    const wb = new S.Workbook();
    const sh = wb.getSheet(0);
    try {
      sh.setFormula(26, 0, '=R[-1]C[-1]+1');
    } catch {
      /* expected in A1 mode */
    }
    sh.setArrayFormula(14, 6, 4, 1, 'E15:F18', S.SheetArea.viewport);
    expect(sh.getFormula(14, 6)).toBe('E15:F18');
    wb.destroy();
  });

  it('D: custom function registration then evaluation (battery customFn)', () => {
    const wb = new S.Workbook();
    const sh = wb.getActiveSheet();
    class Triple extends (S as any).CalcEngine.Functions.Function {
      constructor() {
        super('TRIPLE', 1, 1);
      }
      evaluate(_c: any, args: any[]) {
        return Number(args[0]) * 3;
      }
    }
    class Plain extends (S as any).CalcEngine.Functions.Function {
      constructor() {
        super('PLAIN', 1, 1);
      }
      evaluate(...args: any[]) {
        return Number(args[0]) + 1;
      }
    }
    wb.addCustomFunction(new Triple());
    wb.addCustomFunction(new Plain());
    sh.setFormula(12, 0, '=TRIPLE(5)');
    // Official (battery customFn): the trial calls evaluate(...args) bare, so the Triple
    // body's `args[0]` throws — the trial turns the user exception into a #VALUE! cell
    // error (probe customfn-probe: {"_calcError":"#VALUE!","_code":15}), and Plain = 6.
    const v = sh.getValue(12, 0);
    expect(String(v)).toBe('#VALUE!');
    expect(sh.getValue(12, 2)).toBe(null);
    sh.setFormula(12, 2, '=PLAIN(5)');
    expect(sh.getValue(12, 2)).toBe(6);
    const got = wb.getCustomFunction('TRIPLE');
    wb.removeCustomFunction('TRIPLE');
    sh.setFormula(12, 1, '=TRIPLE(5)');
    expect(String(sh.getValue(12, 1))).toBe('#NAME?');
    expect(
      got && (got.name || ((got as any).getName && (got as any).getName())),
    ).toBe('TRIPLE');
    // The failing evaluation must not poison the sheet: later writes and row ops work
    // (battery keys p.deletecontrol / p.arraydelete2 — everything after customFn crashed).
    sh.setValue(34, 0, 5);
    sh.setValue(35, 0, 6);
    sh.deleteRows(34, 1);
    expect(sh.getValue(34, 0)).toBe(6);
    sh.setFormula(34, 1, '=PLAIN(1)+PLAIN(2)');
    expect(sh.getValue(34, 1)).toBe(5);
    wb.destroy();
  });

  it('E: hideRows advances the serialized topCellIndex past the hidden band, sticky (t135 hideRows, probe idx-probe)', () => {
    const wb = new S.Workbook();
    const sh = wb.getActiveSheet();
    for (let r = 0; r < 8; r++) sh.setValue(r, 0, r);
    const idx = () => (sh.toJSON() as any).topCellIndex;
    for (let r = 0; r <= 4; r++) sh.setRowVisible(r, false);
    expect(idx()).toBe(5);
    // unhiding never walks it back (probe `hider1`: hide 0 then show 0 keeps 1)
    sh.setRowVisible(0, true);
    expect(idx()).toBe(5);
    // a middle-row hide leaves it alone (probe `hideMid`)
    const wb2 = new S.Workbook();
    const sh2 = wb2.getActiveSheet();
    sh2.setRowVisible(3, false);
    expect((sh2.toJSON() as any).topCellIndex).toBe(0);
    // hiding columns does NOT walk leftCellIndex (probe `hideC3`: the trial keeps 0)
    sh2.setColumnVisible(0, false);
    sh2.setColumnVisible(1, false);
    expect((sh2.toJSON() as any).leftCellIndex).toBe(0);
    wb.destroy();
    wb2.destroy();
  });
});
