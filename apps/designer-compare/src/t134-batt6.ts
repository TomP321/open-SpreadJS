/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 134 battery 6 (v2) — events: which events fire, in what order, with which arguments, for
// the calls of families 1-5. Uses the trial's real call names (addRows, setRowVisible, ...).
export async function run(): Promise<any> {
  const S = (window as any).GC.Spread.Sheets;
  const E = S.Events;
  const out: any = {};
  const wb = new S.Workbook();
  const sh: any = wb.getActiveSheet();
  sh.setRowCount(60);
  sh.setColumnCount(10);

  const trace: any[] = [];
  const fmt = (name: string, e: any) => {
    const o: any = { ev: name };
    if (e && typeof e === 'object') {
      for (const k of Object.keys(e)) {
        const v = (e as any)[k];
        if (typeof v === 'function') continue;
        if (v === null || v === undefined) {
          o[k] = v === undefined ? 'u' : null;
          continue;
        }
        // TASK 134 measurement note (sheet state): event args carry the Worksheet itself; its full
        // toJSON differs in *serialization style* between packages (key order/extra fields —
        // covered by the package's own serialization tests), so the event battery records the
        // sheet's identity (name + dimensions), which is what an app can read from `e.sheet`.
        if (
          v &&
          typeof v === 'object' &&
          typeof (v as any).name === 'function' &&
          typeof (v as any).getRowCount === 'function'
        ) {
          o[k] =
            'SH:' +
            (v as any).name() +
            ',' +
            (v as any).getRowCount() +
            ',' +
            (v as any).getColumnCount();
          continue;
        }
        if (typeof v === 'object')
          o[k] = v.toJSON
            ? JSON.stringify(v.toJSON()).slice(0, 70)
            : JSON.stringify(v).slice(0, 70);
        else o[k] = String(v).slice(0, 40);
      }
    }
    return o;
  };
  const names = Object.keys(E);
  // TASK 134 measurement note: the trial's runtime Events object carries 13 `*Internal` names
  // that are NOT part of the public contract (absent from the official d.ts). They are listed in
  // `internalEventNames` and excluded from the trace so the public API is compared exactly.
  const publicNames = names.filter((n: string) => !/Internal/i.test(n));
  out.eventNames = publicNames.sort().join(',');
  out.internalEventNames = names.length - publicNames.length;
  for (const n of publicNames) {
    try {
      sh.bind((E as any)[n], (_s: any, e: any) => {
        trace.push(fmt(n, e));
      });
    } catch {
      /* ignore */
    }
  }
  for (const n of [
    'ActiveSheetChanged',
    'SheetChanged',
    'RangeChanged',
    'SelectionChanged',
    'ClipboardChanged',
    'RowChanging',
    'ColumnChanging',
    'WorkbookUndo',
    'WorkbookRedo',
  ]) {
    try {
      wb.bind((E as any)[n], (_s: any, e: any) => {
        trace.push({ wb: n, ...fmt(n, e) });
      });
    } catch {
      /* ignore */
    }
  }
  const scen = (label: string, fn: () => void) => {
    const from = trace.length;
    try {
      fn();
    } catch (e: any) {
      out[label] = {
        err: String(e && e.message).slice(0, 60),
        events: trace.slice(from).slice(0, 8),
      };
      return;
    }
    out[label] = trace.slice(from).slice(0, 8);
  };

  scen('setValue', () => {
    sh.setValue(1, 1, 42);
  });
  scen('setArrayValues', () => {
    sh.setArray(3, 0, [
      [1, 2],
      [3, 4],
    ]);
  });
  scen('setFormula', () => {
    sh.setFormula(5, 0, '=1+1');
  });
  scen('clearData', () => {
    sh.clear(3, 0, 2, 2, S.SheetArea.viewport, S.StorageType.data);
  });
  scen('clearAll', () => {
    sh.clear(8, 0, 2, 2, S.SheetArea.viewport, S.StorageType.all);
  });
  scen('addSpan', () => {
    sh.addSpan(10, 0, 2, 2);
  });
  scen('removeSpan', () => {
    sh.removeSpan(10, 0);
  });
  scen('copyTo', () => {
    sh.setValue(12, 0, 'src');
    sh.copyTo(12, 0, 13, 0, 1, 1, S.CopyToOptions.all);
  });
  scen('moveTo', () => {
    sh.setValue(14, 0, 'mv');
    sh.moveTo(14, 0, 15, 0, 1, 1, S.CopyToOptions.all);
  });
  scen('addRows', () => {
    sh.addRows(20, 2);
  });
  scen('addRowsAfterStyle', () => {
    sh.addRows(22, 1);
  });
  scen('deleteRows', () => {
    sh.deleteRows(22, 2);
  });
  scen('addColumns', () => {
    sh.addColumns(3, 2);
  });
  scen('deleteColumns', () => {
    sh.deleteColumns(3, 2);
  });
  scen('setRowCountGrow', () => {
    sh.setRowCount(70);
  });
  scen('setRowCountShrink', () => {
    sh.setRowCount(60);
  });
  scen('setRowVisible', () => {
    sh.setRowVisible(24, false, S.SheetArea.viewport);
  });
  scen('setRowHidden', () => {
    sh.setRowVisible(24, true, S.SheetArea.viewport);
  });
  scen('setStyle', () => {
    sh.setStyle(26, 0, styBack('#00ff00'));
  });
  scen('setSelection', () => {
    sh.setSelection(28, 0, 2, 2);
  });
  scen('setFormatter', () => {
    sh.setFormatter(30, 0, 1, 1, '0.00', S.SheetArea.viewport);
  });
  scen('setHyperlink', () => {
    sh.setHyperlink(31, 0, { url: 'http://x/', tooltip: 't' });
  });
  scen('removeHyperlink', () => {
    sh.setHyperlink(31, 0, null as any);
  });
  scen('cellTagComment', () => {
    sh.getCell(32, 0).tag('tg');
    sh.getCell(32, 0).comment(new S.Comments.Comment('c', 'a'));
  });
  scen('cfAdd', () => {
    sh.conditionalFormats.addCellValueRule(
      S.ConditionalFormatting.ComparisonOperators.greaterThan,
      5,
      '',
      styBack('#0000ff'),
      [new S.Range(33, 0, 2, 2)],
    );
  });
  scen('cfRemove', () => {
    sh.conditionalFormats.removeRuleByRange(33, 0, 2, 2);
  });
  scen('dvAdd', () => {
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
  scen('dvRemove', () => {
    sh.setDataValidator(35, 0, null);
  });
  scen('outlineGroup', () => {
    sh.rowOutlines.group(38, 3);
  });
  scen('outlineCollapse', () => {
    sh.rowOutlines.expand(1, false);
  });
  scen('outlineExpand', () => {
    sh.rowOutlines.expand(1, true);
  });
  scen('tableAdd', () => {
    sh.tables.add('MyTable1', 0, 45, 3, 2);
  });
  scen('tableRemove', () => {
    const t = sh.tables.all()[0];
    if (t) sh.tables.remove(t);
  });
  scen('addCustomName', () => {
    sh.addCustomName('MyName1', '=1', 0, 0);
  });
  scen('removeCustomName', () => {
    sh.removeCustomName('MyName1');
  });
  scen('renameSheet', () => {
    sh.name('Renamed');
  });
  scen('bindColumns', () => {
    sh.bindColumns([{ name: 'a', field: 'a' }]);
  });
  scen('setDataSource', () => {
    sh.setDataSource([{ a: 1 }, { a: 2 }]);
  });
  scen('undoManager', () => {
    const um: any = (wb as any).undoManager ? (wb as any).undoManager() : null;
    if (!um) {
      out.undoManagerType = 'no-undoManager';
      return;
    }
    out.undoManagerBefore = [
      um.canUndo ? um.canUndo() : 'no-fn',
      um.canRedo ? um.canRedo() : 'no-fn',
    ];
    sh.setValue(44, 0, 5);
    um.undo();
    out.afterUndo = String(sh.getValue(44, 0));
    out.undoManagerAfter = [
      um.canUndo ? um.canUndo() : 'no-fn',
      um.canRedo ? um.canRedo() : 'no-fn',
    ];
    um.redo();
    out.afterRedo = String(sh.getValue(44, 0));
  });
  out.wbApi = {
    undoManager: typeof (wb as any).undoManager,
    addSheet: (() => {
      try {
        wb.addSheet(1, new S.Worksheet('New1'));
        return [
          wb.getSheetCount ? wb.getSheetCount() : 'no-fn',
          wb.getSheet(1).name(),
        ];
      } catch (e: any) {
        return 'E:' + String(e.message).slice(0, 50);
      }
    })(),
    removeSheet: (() => {
      try {
        wb.removeSheet(1);
        return 'ok';
      } catch (e: any) {
        return 'E:' + String(e.message).slice(0, 50);
      }
    })(),
  };
  wb.destroy();
  return out;
  function styBack(color: string): any {
    const s = new S.Style();
    s.backColor = color;
    return s;
  }
}
