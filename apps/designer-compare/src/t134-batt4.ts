/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 134 battery 4 (v2) — formulas.
export async function run(): Promise<any> {
  const S = (window as any).GC.Spread.Sheets;
  const out: any = {};
  const T = (k: string, fn: any) => {
    try {
      out[k] = fn();
    } catch (e: any) {
      out[k] = { err: String(e && e.message).slice(0, 80) };
    }
  };
  const wb = new S.Workbook();
  const sh: any = wb.getActiveSheet();
  sh.setRowCount(30);
  sh.setColumnCount(10);

  T('sum', () => {
    sh.setValue(0, 0, 2);
    sh.setValue(1, 0, 3);
    sh.setFormula(2, 0, '=SUM(A1:B2)');
    return [sh.getValue(2, 0), sh.getFormula(2, 0), sh.getText(2, 0)];
  });
  T('recalc', () => {
    sh.setFormula(3, 0, '=A3*2');
    const a = sh.getValue(3, 0);
    sh.setValue(0, 0, 10);
    return [a, sh.getValue(3, 0)];
  });
  T('chain', () => {
    sh.setValue(4, 0, 1);
    sh.setFormula(5, 0, '=A5+1');
    sh.setFormula(6, 0, '=A6*10');
    const a = sh.getValue(6, 0);
    sh.setValue(4, 0, 2);
    return [a, sh.getValue(6, 0)];
  });
  T('errDiv', () => {
    sh.setFormula(7, 0, '=1/0');
    const v = sh.getValue(7, 0);
    const raw = sh.getCell(7, 0).value();
    return {
      type: typeof v,
      str: String(v),
      text: sh.getText(7, 0),
      rawStr: String(raw),
      rawJSON: (() => {
        try {
          return JSON.stringify(raw);
        } catch {
          return 'nojson';
        }
      })(),
    };
  });
  T('errRef', () => {
    sh.setFormula(7, 1, '=Z99');
    return [String(sh.getValue(7, 1)), sh.getText(7, 1)];
  });
  T('errName', () => {
    sh.setFormula(7, 2, '=NOPE()');
    return [String(sh.getValue(7, 2)), sh.getText(7, 2)];
  });
  T('textPlus', () => {
    sh.setValue(8, 0, 'abc');
    sh.setFormula(8, 1, '=A9+1');
    return [String(sh.getValue(8, 1)), sh.getText(8, 1)];
  });
  T('circular', () => {
    sh.setFormula(9, 0, '=B10');
    sh.setFormula(9, 1, '=A10');
    return [String(sh.getValue(9, 0)), String(sh.getValue(9, 1))];
  });
  T('precedents', () =>
    (sh.getPrecedents(2, 0) || []).map((i: any) => ({
      keys: Object.keys(i).sort(),
      rr: i.rowRange ? [i.rowRange.row, i.rowRange.rowCount] : 'none',
      cr: i.colRange ? [i.colRange.col, i.colRange.colCount] : 'none',
      arr: i.isArrayFormula,
    })),
  );
  T('dependents', () =>
    (sh.getDependents(0, 0) || []).map((i: any) => ({
      keys: Object.keys(i).sort(),
      rr: i.rowRange ? [i.rowRange.row, i.rowRange.rowCount] : 'none',
      cr: i.colRange ? [i.colRange.col, i.colRange.colCount] : 'none',
      f: i.formulaText,
    })),
  );
  T('name', () => {
    const ret = sh.addCustomName('nmA', '=A1*3', 0, 0);
    sh.setFormula(10, 0, '=nmA');
    const n = sh.getCustomNames()[0];
    const j = sh.toJSON();
    return {
      retType: typeof ret,
      v: sh.getValue(10, 0),
      name: n.getName(),
      formula: String(n.getExpression()),
      baseRow: n.getRow(),
      baseCol: n.getColumn(),
      count: sh.getCustomNames().length,
      namesJSON: j.names ? JSON.stringify(j.names) : 'absent',
    };
  });
  T('nameRemove', () => {
    sh.removeCustomName('nmA');
    return [
      String(sh.getValue(10, 0)),
      sh.getCustomNames().map((x: any) => x.getName()),
    ];
  });
  T('wbName', () => {
    wb.addCustomName('glob1', '=7', 0, 0);
    sh.setFormula(11, 0, '=glob1+1');
    const v = sh.getValue(11, 0);
    const names = wb.getCustomNames
      ? wb.getCustomNames().map((x: any) => x.getName())
      : 'no-fn';
    wb.removeCustomName('glob1');
    return { v, names };
  });
  T('customFn', () => {
    class Triple
      extends ((window as any).GC.Spread.CalcEngine as any).Functions.Function
    {
      constructor() {
        super('TRIPLE', 1, 1);
      }
      evaluate(_c: any, args: any[]) {
        return Number(args[0]) * 3;
      }
    }
    wb.addCustomFunction(new Triple());
    sh.setFormula(12, 0, '=TRIPLE(5)');
    const v = sh.getValue(12, 0);
    class Plain
      extends ((window as any).GC.Spread.CalcEngine as any).Functions.Function
    {
      constructor() {
        super('PLAIN', 1, 1);
      }
      evaluate(...args: any[]) {
        return Number(args[0]) + 1;
      }
    }
    wb.addCustomFunction(new Plain());
    sh.setFormula(12, 2, '=PLAIN(5)');
    const plain = sh.getValue(12, 2);
    const got = wb.getCustomFunction('TRIPLE');
    wb.removeCustomFunction('TRIPLE');
    sh.setFormula(12, 1, '=TRIPLE(5)');
    return {
      v,
      plain,
      gotName: got && (got.name || (got.getName && got.getName())),
      after: String(sh.getValue(12, 1)),
    };
  });
  T('arrayFormula', () => {
    for (let r = 14; r < 18; r++) {
      sh.setValue(r, 0, r - 13);
      sh.setValue(r, 1, (r - 13) * 10);
    }
    sh.setArrayFormula(14, 2, 4, 1, 'A15:A18*B15:B18', S.SheetArea.viewport);
    return {
      vals: [14, 15, 16, 17].map((r) => sh.getValue(r, 2)),
      f: sh.getFormula(14, 2),
      t: sh.getText(14, 2),
    };
  });
  T('arrayClear', () => {
    sh.clear(
      14,
      2,
      4,
      1,
      S.SheetArea.viewport,
      S.StorageType.data | S.StorageType.formula,
    );
    return [14, 15, 16, 17].map((r) => String(sh.getValue(r, 2)));
  });
  T('arrayDelete', () => {
    sh.setValue(19, 0, 5);
    sh.setValue(20, 0, 6);
    sh.setValue(21, 0, 7);
    sh.setArrayFormula(19, 1, 3, 1, 'A20:A22', S.SheetArea.viewport);
    const before = [19, 20, 21].map((r) => sh.getValue(r, 1));
    sh.deleteRows(19, 1);
    return {
      before,
      after: [18, 19, 20].map((r) => String(sh.getValue(r, 1))),
      f: String(sh.getFormula(18, 1)),
    };
  });
  T('crossSheet', () => {
    const o: any = { addErr: 'none' };
    let sh2: any = null;
    try {
      wb.addSheet();
      sh2 = wb.getSheet(1);
    } catch (e: any) {
      o.addErr = String(e && e.message).slice(0, 60);
    }
    if (!sh2) {
      o.count = wb.getSheetCount();
      return o;
    }
    sh2.setValue(0, 0, 42);
    sh.setFormula(23, 0, '=Sheet2!A1*2');
    o.v = sh.getValue(23, 0);
    o.name = sh2.name();
    o.count = wb.getSheetCount();
    return o;
  });
  T('setValueFormulaStr', () => {
    sh.setValue(24, 0, '=2+3');
    return [
      String(sh.getValue(24, 0)),
      String(sh.getFormula(24, 0)),
      sh.getText(24, 0),
    ];
  });
  T('formulaFormatter', () => {
    sh.getCell(24, 0).formatter('#,##0.00');
    sh.setFormula(24, 0, '=1234.5/2');
    return [sh.getValue(24, 0), sh.getText(24, 0)];
  });
  T('setFormulaNull', () => {
    sh.setFormula(24, 0, null as any);
    return [String(sh.getValue(24, 0)), String(sh.getFormula(24, 0))];
  });
  T('calcSuspend', () => {
    sh.setFormula(25, 0, '=A1');
    sh.suspendCalcService(false);
    sh.setValue(0, 0, 9);
    const mid = String(sh.getValue(25, 0));
    sh.resumeCalcService(false);
    return [mid, String(sh.getValue(25, 0))];
  });
  T('namedStyleFormula', () => {
    const o: any = {};
    sh.options.referenceStyle = (S.ReferenceStyle as any).R1C1;
    o.enum = S.ReferenceStyle;
    o.shOpt = sh.options.referenceStyle;
    sh.setFormula(26, 0, '=R[-1]C[-1]+1');
    o.stored = sh.getFormula(26, 0);
    o.value = String(sh.getValue(26, 0));
    sh.setFormula(26, 1, '=A27+B27');
    o.mixed = sh.getFormula(26, 1);
    sh.options.referenceStyle = (S.ReferenceStyle as any).A1;
    o.back = sh.getFormula(26, 0);
    return o;
  });
  wb.destroy();
  return out;
}
