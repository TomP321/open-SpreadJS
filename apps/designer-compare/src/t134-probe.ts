/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 134 probe — questions the batt6 traces left open: async event timing, R1C1 formulas,
// custom functions, array-formula row delete details, WorksheetDataChanged type names,
// span/removeSpan full args, setSelection/renameSheet settle.
export async function run(): Promise<any> {
  const S = (window as any).GC.Spread.Sheets;
  const out: any = {};
  const T = (k: string, fn: any) => {
    try {
      out[k] = fn();
    } catch (e: any) {
      out[k] = {
        err: String(e && e.message).slice(0, 80),
        type: typeof e,
        isErr: e instanceof Error,
      };
    }
  };
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  // --- clear StorageType combos → WorksheetDataChanged.type
  const wb1 = new S.Workbook();
  const sh1: any = wb1.getActiveSheet();
  sh1.setRowCount(40);
  sh1.setColumnCount(8);
  const trace1: string[] = [];
  const E = S.Events;
  const names = [
    'WorksheetDataChanged',
    'RangeChanged',
    'CellChanged',
    'RowChanging',
    'RowChanged',
    'ColumnChanging',
    'ColumnChanged',
    'ValueChanged',
    'SheetNameChanging',
    'SheetNameChanged',
    'SelectionChanging',
    'SelectionChanged',
    'ActiveCellChanged',
    'EnterCell',
    'CommentChanged',
  ];
  for (const n of names) {
    if ((E as any)[n]) {
      try {
        sh1.bind((E as any)[n], (_s: any, e: any) => {
          trace1.push(
            n +
              (e && e.type !== undefined ? ':' + String(e.type) : '') +
              (e && e.action !== undefined ? '/a' + e.action : ''),
          );
        });
      } catch {
        /* ignore */
      }
    }
  }
  const scen1 = async (label: string, fn: () => void, settle = 400) => {
    trace1.length = 0;
    try {
      fn();
    } catch (e: any) {
      out[label] = { err: String(e && e.message).slice(0, 60) };
      return;
    }
    await wait(settle);
    out[label] = trace1.slice(0, 12);
  };
  const ST = S.StorageType;
  await scen1('clear_style', () =>
    sh1.clear(0, 0, 2, 2, S.SheetArea.viewport, ST.style),
  );
  await scen1('clear_comment', () =>
    sh1.clear(0, 0, 2, 2, S.SheetArea.viewport, ST.comment),
  );
  await scen1('clear_tag', () =>
    sh1.clear(0, 0, 2, 2, S.SheetArea.viewport, ST.tag),
  );
  await scen1('clear_data_style', () =>
    sh1.clear(0, 0, 2, 2, S.SheetArea.viewport, ST.data | ST.style),
  );
  await scen1('clear_formula_only', () =>
    sh1.clear(0, 0, 2, 2, S.SheetArea.viewport, ST.formula),
  );
  await scen1('span_remove', () => sh1.removeSpan(0, 0));
  await scen1('span_add', () => sh1.addSpan(3, 0, 2, 2));
  await scen1('rowvisible', () =>
    sh1.setRowVisible(5, false, S.SheetArea.viewport),
  );
  await scen1('setcolcount', () => sh1.setColumnCount(7));
  await scen1('setselection600', () => sh1.setSelection(10, 1, 2, 2));
  await scen1('renamesheet600', () => sh1.name('Probe1'));
  await scen1('hyperlink600', () =>
    sh1.setHyperlink(12, 0, { url: 'u', tooltip: 't' }),
  );
  await scen1('formatter600', () =>
    sh1.setFormatter(13, 0, 1, 1, '0.00', S.SheetArea.viewport),
  );
  await scen1('comment600', () =>
    sh1.getCell(14, 0).comment(new S.Comments.Comment('c', 'a')),
  );
  await scen1('tag600', () => sh1.getCell(14, 1).tag('tg'));
  await scen1('deleterowsv', () => {
    sh1.setValue(20, 0, 1);
    sh1.deleteRows(18, 3);
  });

  // --- R1C1 + cross-sheet names + custom fn (fixed battery bug) + array delete details
  const wb2 = new S.Workbook();
  const sh2: any = wb2.getActiveSheet();
  sh2.setRowCount(40);
  sh2.setColumnCount(8);
  T('p.r1c1', () => {
    const o: any = {};
    sh2.options.referenceStyle = S.ReferenceStyle.R1C1;
    o.enum = JSON.stringify(S.ReferenceStyle);
    try {
      sh2.setFormula(26, 0, '=R[-1]C[-1]+1');
      o.r1c1rel = [sh2.getFormula(26, 0), String(sh2.getValue(26, 0))];
    } catch (e: any) {
      o.r1c1rel = 'E:' + String(e && e.message).slice(0, 60);
    }
    try {
      sh2.setValue(25, 0, 41);
      o.after = String(sh2.getValue(26, 0));
    } catch (e: any) {
      o.after = 'E:' + String(e.message).slice(0, 60);
    }
    try {
      sh2.setFormula(26, 1, '=A27+B27');
      o.mixed = sh2.getFormula(26, 1);
    } catch (e: any) {
      o.mixed = 'E:' + String(e && e.message).slice(0, 60);
    }
    sh2.options.referenceStyle = S.ReferenceStyle.A1;
    try {
      o.back = sh2.getFormula(26, 0);
    } catch (e: any) {
      o.back = 'E:' + String(e.message).slice(0, 60);
    }
    return o;
  });
  T('p.customfn', () => {
    const o: any = {};
    let ctor: any;
    try {
      ctor = (window as any).GC.Spread.CalcEngine.Functions.Function;
      o.hasFnClass = typeof ctor;
    } catch (e: any) {
      o.hasFnClass = 'E:' + String(e.message).slice(0, 50);
      return o;
    }
    class Trip2 extends ctor {
      constructor() {
        super('TRIPLE', 1, 1);
      }
      evaluate(_c: any, args: any[]) {
        o.evalArgs = args ? JSON.stringify(args).slice(0, 60) : 'noargs';
        return Number(args[0]) * 3;
      }
    }
    class Plain extends ctor {
      constructor() {
        super('PLAIN', 1, 1);
      }
      evaluate(_c: any, args: any[]) {
        return Number(args[0]) + 1;
      }
    }
    wb2.addCustomFunction(new Trip2());
    sh2.setFormula(30, 0, '=TRIPLE(5)');
    o.v = String(sh2.getValue(30, 0));
    wb2.addCustomFunction(new Plain());
    sh2.setFormula(30, 1, '=PLAIN(5)');
    o.plain = String(sh2.getValue(30, 1));
    const got = wb2.getCustomFunction('TRIPLE');
    o.gotType = got ? typeof got : String(got);
    o.gotName = got
      ? (got.name ?? (got.getName ? got.getName() : 'none'))
      : 'none';
    wb2.removeCustomFunction('TRIPLE');
    sh2.setFormula(30, 2, '=TRIPLE(5)');
    o.after = String(sh2.getValue(30, 2));
    return o;
  });
  T('p.crosssheet', () => {
    const o: any = { addErr: 'none' };
    wb2.addSheet();
    const s2 = wb2.getSheet(1);
    s2.setValue(0, 0, 42);
    try {
      sh2.setFormula(31, 0, '=Sheet2!A1*2');
      o.v = String(sh2.getValue(31, 0));
    } catch (e: any) {
      o.v = 'E:' + String(e.message).slice(0, 60);
    }
    try {
      sh2.addCustomName('xn', '=Sheet2!A1', 0, 0);
      o.nameErr = 'none';
      sh2.setFormula(31, 1, '=xn+1');
      o.nv = String(sh2.getValue(31, 1));
    } catch (e: any) {
      o.nameErr = 'E:' + String(e.message).slice(0, 60);
    }
    o.count = wb2.getSheetCount();
    o.s2name = s2.name();
    return o;
  });
  T('p.arraydelete', () => {
    const o: any = {};
    sh2.setValue(19, 0, 5);
    sh2.setValue(20, 0, 6);
    sh2.setValue(21, 0, 7);
    sh2.setArrayFormula(19, 1, 3, 1, 'A20:A22', S.SheetArea.viewport);
    o.before = [19, 20, 21].map((r) => String(sh2.getValue(r, 1)));
    o.beforeF = [19, 20, 21].map((r) => String(sh2.getFormula(r, 1)));
    sh2.deleteRows(19, 1);
    o.afterV = [18, 19, 20, 21].map((r) => String(sh2.getValue(r, 1)));
    o.afterA = [18, 19, 20, 21].map((r) => String(sh2.getValue(r, 0)));
    o.afterF = [18, 19, 20, 21].map((r) => String(sh2.getFormula(r, 1)));
    return o;
  });
  T('p.deletecontrol', () => {
    const o: any = {};
    sh2.setValue(34, 0, 5);
    sh2.setValue(35, 0, 6);
    sh2.setValue(36, 0, 7);
    sh2.deleteRows(34, 1);
    o.after = [33, 34, 35, 36].map((r) => String(sh2.getValue(r, 0)));
    o.count = sh2.getRowCount();
    return o;
  });
  T('p.r1c1b', () => {
    const o: any = { keys: Object.keys(S.ReferenceStyle) };
    sh2.options.referenceStyle = S.ReferenceStyle.r1c1;
    o.optSet = String(sh2.options.referenceStyle);
    try {
      sh2.setFormula(32, 0, '=R[-1]C[-1]+1');
      o.rel = [sh2.getFormula(32, 0), String(sh2.getValue(32, 0))];
    } catch (e: any) {
      o.rel = 'E:' + String(e && (e.message ?? e)).slice(0, 60);
    }
    try {
      o.rel2 = sh2.getFormula(32, 0);
    } catch (e: any) {
      o.rel2 = 'E:' + String(e && (e.message ?? e)).slice(0, 40);
    }
    sh2.options.referenceStyle = S.ReferenceStyle.a1;
    return o;
  });
  T('p.nameqs', () => {
    const o: any = {};
    const s2 = wb2.getSheet(1);
    try {
      sh2.addCustomName('xn2', '=Sheet2!A1+1', 0, 0);
      sh2.setFormula(33, 0, '=xn2');
      o.v = String(sh2.getValue(33, 0));
      o.f = sh2.getFormula(33, 0);
    } catch (e: any) {
      o.err = String(e && (e.message ?? e)).slice(0, 60);
    }
    try {
      wb2.addCustomName('gn2', '=Sheet2!A1', 0, 0);
      s2.setFormula(5, 0, '=gn2*2');
      o.wbv = String(s2.getValue(5, 0));
    } catch (e: any) {
      o.wberr = String(e && (e.message ?? e)).slice(0, 60);
    }
    try {
      sh2.addCustomName('xn3', '=ProbeSheet!A1', 0, 0);
      o.q = 'none';
    } catch (e: any) {
      o.q = 'E:' + String(e && (e.message ?? e)).slice(0, 50);
    }
    return o;
  });
  T('p.arraydelete2', () => {
    const o: any = { c0: sh2.getRowCount() };
    const ev: string[] = [];
    try {
      sh2.bind(S.Events.InvalidOperation, (_s: any, e: any) =>
        ev.push(
          'InvalidOperation:' +
            JSON.stringify(e && { type: e.type, message: e.message }).slice(
              0,
              80,
            ),
        ),
      );
    } catch {
      /* ignore */
    }
    for (const r of [14, 15, 16, 17]) {
      sh2.setValue(r, 4, r - 13);
      sh2.setValue(r, 5, (r - 13) * 10);
    }
    sh2.setArrayFormula(14, 6, 4, 1, 'E15:F18', S.SheetArea.viewport);
    o.c1 = sh2.getRowCount();
    sh2.deleteRows(15, 1); // interior spill row
    o.c2 = sh2.getRowCount();
    o.v = [13, 14, 15, 16, 17].map((r) => String(sh2.getValue(r, 6)));
    o.f = [13, 14, 15, 16, 17].map((r) => String(sh2.getFormula(r, 6)));
    o.ev = ev;
    sh2.deleteRows(13, 1); // anchor row (now at 14)
    o.c3 = sh2.getRowCount();
    o.v2 = [13, 14, 15].map((r) => String(sh2.getValue(r, 6)));
    o.f2 = [13, 14, 15].map((r) => String(sh2.getFormula(r, 6)));
    return o;
  });
  T('p.r1c1wb', () => {
    const o: any = {};
    wb2.options.referenceStyle = S.ReferenceStyle.r1c1;
    o.wbOpt = String(wb2.options.referenceStyle);
    try {
      sh2.setFormula(28, 0, '=R[-1]C[-1]+1');
      o.rel = [sh2.getFormula(28, 0), String(sh2.getValue(28, 0))];
    } catch (e: any) {
      o.rel = 'E:' + String(e && (e.message ?? e)).slice(0, 60);
    }
    try {
      sh2.setFormula(28, 1, '=A29+B29');
      o.a1mix = sh2.getFormula(28, 1);
    } catch (e: any) {
      o.a1mix = 'E:' + String(e && (e.message ?? e)).slice(0, 50);
    }
    wb2.options.referenceStyle = S.ReferenceStyle.a1;
    try {
      o.back = sh2.getFormula(28, 0);
    } catch (e: any) {
      o.back = 'E:' + String(e && (e.message ?? e)).slice(0, 50);
    }
    return o;
  });
  wb1.destroy();
  wb2.destroy();

  // --- hosted: setSelection and rename settle behavior
  const hosted = (window as any).__designerCompare?.spread;
  if (hosted) {
    const sh3: any = hosted.getActiveSheet();
    const trace3: string[] = [];
    const bind3: any[] = [];
    for (const n of names) {
      if ((E as any)[n]) {
        try {
          sh3.bind((E as any)[n], (_s: any, _e: any) => {
            trace3.push(n);
          });
          bind3.push(n);
        } catch {
          /* ignore */
        }
      }
    }
    const scen3 = async (label: string, fn: () => void, settle = 600) => {
      trace3.length = 0;
      fn();
      await wait(settle);
      out['hosted.' + label] = trace3.slice(0, 12);
    };
    await scen3('setSelection600', () => sh3.setSelection(6, 3, 2, 2));
    await scen3('rename600', () => sh3.name('Data'));
    await scen3('editEnterCell', () => {
      sh3.setValue(7, 3, 'probe');
    });
    for (const n of bind3) {
      try {
        sh3.unbind((E as any)[n]);
      } catch {
        /* ignore */
      }
    }
  }
  return out;
}
