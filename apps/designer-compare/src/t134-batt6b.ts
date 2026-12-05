/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 134 battery 6 (v3) — events on the HOSTED designer workbook (both sides render a real
// workbook, so selection/paint events behave like they do in an app). Records the event name and
// its key arguments in firing order for each call, with a small settle so deferred events appear.
export async function run(): Promise<any> {
  const S = (window as any).GC.Spread.Sheets;
  const E = S.Events;
  const out: any = {};
  const wb: any = (window as any).__designerCompare.spread;
  const sh: any = wb.getActiveSheet();
  const trace: any[] = [];
  const fmt = (name: string, e: any) => {
    const o: any = { ev: name };
    if (e && typeof e === 'object') {
      for (const k of [
        'row',
        'col',
        'rowCount',
        'colCount',
        'action',
        'sheetName',
        'cancel',
        'index',
        'name',
        'newValue',
        'oldText',
        'newText',
        'editMode',
        'type',
      ]) {
        if (e[k] === undefined) continue;
        const v = e[k];
        o[k] =
          v && typeof v === 'object'
            ? JSON.stringify(v).slice(0, 50)
            : String(v).slice(0, 40);
      }
    }
    return o;
  };
  const bound: string[] = [];
  const handlerOf = (name: string) => (_s: any, e: any) => {
    trace.push(fmt(name, e));
  };
  for (const n of Object.keys(E)) {
    if (/Internal/i.test(n)) continue; // internal events are noise: not part of what apps bind
    try {
      sh.bind((E as any)[n], handlerOf(n));
      bound.push(n);
    } catch {
      /* ignore */
    }
  }
  out.bound = bound.length;
  const wait = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));
  const scen = async (label: string, fn: () => void) => {
    trace.length = 0;
    try {
      fn();
    } catch (e: any) {
      out[label] = { err: String(e && e.message).slice(0, 60) };
      return;
    }
    await wait(120);
    out[label] = trace.slice(0, 10);
  };

  sh.suspendPaint();
  sh.setRowCount(80);
  sh.setColumnCount(50);
  sh.clear(0, 0, 60, 12, S.SheetArea.viewport, S.StorageType.all);
  sh.resumePaint();
  await scen('setValue', () => {
    sh.setValue(1, 1, 42);
  });
  await scen('setArray', () => {
    sh.setArray(3, 0, [
      [1, 2],
      [3, 4],
    ]);
  });
  await scen('setFormula', () => {
    sh.setFormula(5, 0, '=1+1');
  });
  await scen('setArrayFormula', () => {
    sh.setArrayFormula(6, 0, 2, 1, 'A7:A8', S.SheetArea.viewport);
  });
  await scen('clearData', () => {
    sh.clear(3, 0, 2, 2, S.SheetArea.viewport, S.StorageType.data);
  });
  await scen('addSpan', () => {
    sh.addSpan(10, 0, 2, 2);
  });
  await scen('removeSpan', () => {
    sh.removeSpan(10, 0);
  });
  await scen('copyTo', () => {
    sh.setValue(12, 0, 'src');
    sh.copyTo(12, 0, 13, 0, 1, 1, S.CopyToOptions.all);
  });
  await scen('moveTo', () => {
    sh.setValue(14, 0, 'mv');
    sh.moveTo(14, 0, 15, 0, 1, 1, S.CopyToOptions.all);
  });
  await scen('addRows', () => {
    sh.addRows(20, 2);
  });
  await scen('deleteRows', () => {
    sh.deleteRows(20, 2);
  });
  await scen('addColumns', () => {
    sh.addColumns(3, 2);
  });
  await scen('deleteColumns', () => {
    sh.deleteColumns(3, 2);
  });
  await scen('setRowCount', () => {
    sh.setRowCount(70);
  });
  await scen('setRowVisible', () => {
    sh.setRowVisible(24, false, S.SheetArea.viewport);
  });
  await scen('setStyle', () => {
    const s = new S.Style();
    s.backColor = '#00ff00';
    sh.setStyle(26, 0, s);
  });
  await scen('setSelection', () => {
    sh.setSelection(28, 0, 2, 2);
  });
  await scen('setFormatter', () => {
    sh.setFormatter(30, 0, 1, 1, '0.00', S.SheetArea.viewport);
  });
  await scen('setHyperlink', () => {
    sh.setHyperlink(31, 0, { url: 'http://x/', tooltip: 't' });
  });
  await scen('cellTag', () => {
    sh.getCell(32, 0).tag('tg');
  });
  await scen('cellComment', () => {
    sh.getCell(32, 0).comment(new S.Comments.Comment('c'));
  });
  await scen('cfAdd', () => {
    const s = new S.Style();
    s.backColor = '#0000ff';
    sh.conditionalFormats.addCellValueRule(
      S.ConditionalFormatting.ComparisonOperators.greaterThan,
      5,
      '',
      s,
      [new S.Range(33, 0, 2, 2)],
    );
  });
  await scen('cfRemove', () => {
    sh.conditionalFormats.removeRuleByRange(33, 0, 2, 2);
  });
  await scen('dvAdd', () => {
    sh.setDataValidator(
      35,
      0,
      2,
      2,
      S.DataValidation.createNumberValidator(
        S.ConditionalFormatting.ComparisonOperators.between,
        1,
        10,
        true,
      ),
    );
  });
  await scen('dvRemove', () => {
    sh.setDataValidator(35, 0, null);
  });
  await scen('outlineGroup', () => {
    sh.rowOutlines.group(38, 3);
  });
  await scen('outlineCollapse', () => {
    sh.rowOutlines.expand(1, false);
  });
  await scen('tableAdd', () => {
    sh.tables.add('MyTable1', 0, 45, 3, 2);
  });
  await scen('tableRemove', () => {
    const t = sh.tables.all()[0];
    if (t) sh.tables.remove(t);
  });
  await scen('addCustomName', () => {
    sh.addCustomName('MyName1', '=1', 0, 0);
  });
  await scen('removeCustomName', () => {
    sh.removeCustomName('MyName1');
  });
  await scen('renameSheet', () => {
    sh.name('Renamed3');
  });
  await scen('undoAddRows', () => {
    const um: any = wb.undoManager ? wb.undoManager() : null;
    if (!um) {
      out.undoManagerType = 'no-undoManager';
      return;
    }
    sh.setValue(44, 0, 5);
    um.undo();
  });
  for (const n of Object.keys(E)) {
    try {
      sh.unbind((E as any)[n], handlerOf(n));
    } catch {
      /* ignore */
    }
  }
  return out;
}
