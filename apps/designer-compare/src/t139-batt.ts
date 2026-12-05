/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 139 dev-only undo/redo battery. Same script runs on ?side=official and ?side=ours.
// For each case: seed a fresh workbook through the API, snapshot, run the action through the
// public command API (or the public sheet API for group-4 probes), then walk the sequence
// undo -> redo -> undo -> undo, snapshotting the normalized workbook JSON, the selection/
// active cell and the undo-manager state (canUndo/canRedo/stack sizes/cmd names) at every step.
// Results are RELATIVE (diffs against the post-setup baseline) so official-vs-ours comparison
// is not polluted by the known TASK 134 serialization differences.

const S = (): any => (window as any).GC.Spread.Sheets;
const Cls = (path: string): any =>
  path.split('.').reduce((o: any, k: string) => o && o[k], S());

/* ---------- normalization + diff helpers (same as t135) ---------- */

const VOLATILE_KEYS = new Set([
  'id',
  'uuid',
  'guid',
  'timestamp',
  'createdTime',
  'modifiedTime',
  'lastModified',
  'editLength',
  'undoEditLength',
  'redoEditLength',
  'fingerprint',
]);

function norm(v: any, depth = 0): any {
  if (v === null || v === undefined) return null;
  if (typeof v === 'function') return 'fn';
  if (typeof v === 'number') return isFinite(v) ? v : String(v);
  if (typeof v === 'string')
    return v.length > 120 ? v.slice(0, 60) + '…len' + v.length : v;
  if (typeof v === 'boolean') return v;
  if (v instanceof Date) return 'DATE:' + v.toISOString();
  if (depth > 24) return 'deep';
  if (Array.isArray(v)) {
    const arr = v.slice(0, 40).map((x) => norm(x, depth + 1));
    if (v.length > 40) arr.push('…len' + v.length);
    return arr;
  }
  const out: any = {};
  for (const k of Object.keys(v).sort()) {
    if (VOLATILE_KEYS.has(k)) continue;
    out[k] = norm(v[k], depth + 1);
  }
  return out;
}

function capVal(v: any): any {
  let s: any;
  try {
    s = JSON.stringify(v);
  } catch {
    s = '"unserializable"';
  }
  if (s === undefined) return '"undefined"';
  return s.length > 120 ? s.slice(0, 100) + '…L' + s.length : s;
}

function flatDiff(
  a: any,
  b: any,
  tokens: (string | number)[],
  out: any[][],
): void {
  if (out.length > 80) {
    if (out[out.length - 1][0][0] !== '@overflow')
      out.push([['@overflow'], out.length, '']);
    return;
  }
  const sa = JSON.stringify(a),
    sb = JSON.stringify(b);
  if (sa === sb) return;
  if (
    a &&
    b &&
    typeof a === 'object' &&
    typeof b === 'object' &&
    Array.isArray(a) === Array.isArray(b)
  ) {
    const keys: (string | number)[] = Array.isArray(a)
      ? Array.from({ length: Math.max(a.length, b.length) }, (_, i) => i)
      : Array.from(new Set([...Object.keys(a), ...Object.keys(b)]));
    for (const k of keys) flattenKeys(a[k], b[k], tokens.concat([k]), out);
    return;
  }
  out.push([
    tokens.join('.'),
    b === undefined ? '(missing)' : capVal(b),
    a === undefined ? 'added' : '',
  ]);
}
function flattenKeys(
  a: any,
  b: any,
  tokens: (string | number)[],
  out: any[][],
): void {
  flatDiff(a, b, tokens, out);
}

function diff(a: any, b: any): any[][] {
  const out: any[][] = [];
  flatDiff(a, b, [], out);
  return out;
}

/* ---------- undo-manager + selection snapshot ---------- */

function selSnap(sh: any): any {
  try {
    return {
      sel: (sh.getSelections() || []).map((x: any) => [
        x.row,
        x.col,
        x.rowCount,
        x.colCount,
      ]),
      active: [sh.getActiveRowIndex(), sh.getActiveColumnIndex()],
    };
  } catch (e: any) {
    return { selErr: String(e && e.message) };
  }
}

function umSnap(wb: any): any {
  const m = wb.undoManager();
  const us = m.getUndoStack() || [];
  const rs = m.getRedoStack() || [];
  return {
    canUndo: m.canUndo(),
    canRedo: m.canRedo(),
    undoLen: us.length,
    redoLen: rs.length,
    cmds: us.map((x: any) =>
      x && typeof x.cmd === 'string'
        ? x.cmd
        : x === undefined
          ? '<undef>'
          : '<none>',
    ),
    max: m.maxSize(),
  };
}

function snap(wb: any): any {
  const out: any = {};
  try {
    out.json = norm(wb.toJSON());
  } catch (e: any) {
    out.json = 'ERR ' + String(e && e.message);
  }
  try {
    out.sel = selSnap(wb.getActiveSheet());
  } catch {
    out.sel = null;
  }
  try {
    out.um = umSnap(wb);
  } catch (e: any) {
    out.um = 'ERR ' + String(e && e.message);
  }
  return out;
}

/* step = one transition; `prevJson`/`prevSel` are compared against */
function step(
  wb: any,
  op: 'undo' | 'redo' | null,
  prevJson: any,
  prevSel: any,
): any {
  const wbAny: any = wb;
  let ret: any = null;
  if (op === 'undo') ret = wbAny.undoManager().undo();
  else if (op === 'redo') ret = wbAny.undoManager().redo();
  const s = snap(wb);
  const dJson = diff(prevJson, s.json);
  const dSel = diff(prevSel, s.sel);
  return { ret, dJson, dSel, um: s.um, json: s.json, sel: s.sel };
}

/* ---------- case runner on a fresh standalone workbook ---------- */

function freshWb(): any {
  const prev = (window as any).__t139wb;
  if (prev) {
    try {
      prev.destroy();
    } catch {
      /* noop */
    }
  }
  let div = document.getElementById('t139-host');
  if (!div) {
    div = document.createElement('div');
    div.style.cssText =
      'position:fixed;left:0;top:0;width:1100px;height:650px;z-index:99999;background:#fff';
    div.id = 't139-host';
    document.body.appendChild(div);
  }
  const wb = new (Cls('Workbook'))(div);
  (window as any).__t139wb = wb;
  return wb;
}

function execCmd(wb: any, cmd: string, opts: any): any {
  try {
    const r = wb
      .commandManager()
      .execute({ cmd, sheetName: wb.getActiveSheet().name(), ...opts });
    return r === undefined ? null : r;
  } catch (e: any) {
    return 'throw:' + String(e && e.message);
  }
}

export interface Case {
  setup?: (wb: any, sh: any) => void;
  action: (wb: any, sh: any) => any;
  probe?: (wb: any, sh: any) => any;
}

const cases: Record<string, Case> = {};
function C(name: string, c: Case): void {
  cases[name] = c;
}

/* ================= GROUP 1 — cell edits, fill, paste-ish, sort/filter ================= */

C('g1.editCell_value', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 1);
    sh.setValue(0, 1, 2);
    sh.setValue(1, 1, 'old');
  },
  action: (wb) =>
    execCmd(wb, 'editCell', { row: 1, col: 1, newValue: 'hello' }),
});
C('g1.editCell_formula', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 1);
    sh.setValue(0, 1, 2);
  },
  action: (wb) =>
    execCmd(wb, 'editCell', { row: 1, col: 1, newValue: '=A1+B1' }),
});
C('g1.editCell_number', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 1);
  },
  action: (wb) => execCmd(wb, 'editCell', { row: 0, col: 0, newValue: 42 }),
});
C('g1.editCell_sameValue', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'same');
  },
  action: (wb) => execCmd(wb, 'editCell', { row: 0, col: 0, newValue: 'same' }),
});
C('g1.editCell_null', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'x');
  },
  action: (wb) => execCmd(wb, 'editCell', { row: 0, col: 0, newValue: null }),
});
C('g1.editCell_overFormula', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 3);
    sh.setFormula(1, 0, '=A1*10');
  },
  action: (wb) => execCmd(wb, 'editCell', { row: 0, col: 0, newValue: 7 }),
});
C('g1.clear_selection', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'a');
    sh.setValue(0, 1, 'b');
    sh.setValue(1, 0, 'c');
    sh.setValue(1, 1, 'd');
    sh.setValue(5, 5, 'keep');
    const st = new (Cls('Style'))();
    st.backColor = '#ff0000';
    sh.setStyle(0, 1, st);
    sh.setSelection(0, 0, 2, 2);
  },
  action: (wb) => execCmd(wb, 'clear', {}),
  probe: (_wb, sh) => ({
    vals: [0, 1].map((r) => [0, 1].map((c) => sh.getValue(r, c))),
    backs: [0, 1].map((r) =>
      [0, 1].map((c) => (sh.getStyle(r, c) || {}).backColor ?? null),
    ),
  }),
});
C('g1.clearValues_selection', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'a');
    sh.setValue(0, 1, 'b');
    sh.setValue(1, 0, 'c');
    const st = new (Cls('Style'))();
    st.backColor = '#ff0000';
    sh.setStyle(0, 0, st);
    sh.setSelection(0, 0, 2, 2);
  },
  action: (wb) => execCmd(wb, 'clearValues', {}),
});
C('g1.clearValues_ranges', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'a');
    sh.setValue(1, 1, 'b');
  },
  action: (wb) =>
    execCmd(wb, 'clearValues', { ranges: [new (Cls('Range'))(0, 0, 2, 2)] }),
});
C('g1.clearAndEditing', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'a');
    sh.setSelection(0, 0, 1, 1);
  },
  action: (wb) => execCmd(wb, 'clearAndEditing', {}),
});
const F = (): any => Cls('Fill');
const fillProbe = (sh: any, rows: number[]): any =>
  rows.map((r) => [sh.getValue(r, 0), sh.getFormula(r, 0), sh.getText(r, 0)]);
const at = (k: string): any => F().AutoFillType[k];
C('g1.fill_copy_down', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 1);
    sh.setValue(1, 0, 2);
  },
  action: (wb) =>
    execCmd(wb, 'fill', {
      startRange: new (Cls('Range'))(0, 0, 2, 1),
      fillRange: new (Cls('Range'))(2, 0, 3, 1),
      autoFillType: at('copyCells'),
      fillDirection: F().FillDirection.down,
    }),
  probe: (_wb, sh) => ({
    rows: fillProbe(sh, [0, 1, 2, 3, 4]),
    sel: sh
      .getSelections()
      .map((x: any) => [x.row, x.col, x.rowCount, x.colCount]),
  }),
});
C('g1.fill_series_down', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 1);
    sh.setValue(1, 0, 2);
  },
  action: (wb) =>
    execCmd(wb, 'fill', {
      startRange: new (Cls('Range'))(0, 0, 2, 1),
      fillRange: new (Cls('Range'))(2, 0, 3, 1),
      autoFillType: at('fillSeries'),
      fillDirection: F().FillDirection.down,
    }),
  probe: (_wb, sh) => ({
    rows: fillProbe(sh, [0, 1, 2, 3, 4]),
    sel: sh
      .getSelections()
      .map((x: any) => [x.row, x.col, x.rowCount, x.colCount]),
  }),
});
C('g1.fill_auto_down', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 1);
    sh.setValue(1, 0, 2);
  },
  action: (wb) =>
    execCmd(wb, 'fill', {
      startRange: new (Cls('Range'))(0, 0, 2, 1),
      fillRange: new (Cls('Range'))(2, 0, 3, 1),
      autoFillType: at('auto'),
      fillDirection: F().FillDirection.down,
    }),
  probe: (_wb, sh) => ({ rows: fillProbe(sh, [0, 1, 2, 3, 4]) }),
});
C('g1.fill_no_type', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 1);
    sh.setValue(1, 0, 2);
  },
  action: (wb) =>
    execCmd(wb, 'fill', {
      startRange: new (Cls('Range'))(0, 0, 2, 1),
      fillRange: new (Cls('Range'))(2, 0, 3, 1),
      fillDirection: F().FillDirection.down,
    }),
  probe: (_wb, sh) => ({
    rows: fillProbe(sh, [0, 1, 2, 3, 4]),
    sel: sh
      .getSelections()
      .map((x: any) => [x.row, x.col, x.rowCount, x.colCount]),
  }),
});
C('g1.fill_without_formatting', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'x');
    const st = new (Cls('Style'))();
    st.fontWeight = 'bold';
    st.backColor = '#00ff00';
    sh.setStyle(0, 0, st);
    const dst = new (Cls('Style'))();
    dst.foreColor = '#0000ff';
    sh.setStyle(1, 0, dst);
  },
  action: (wb) =>
    execCmd(wb, 'fill', {
      startRange: new (Cls('Range'))(0, 0, 1, 1),
      fillRange: new (Cls('Range'))(1, 0, 2, 1),
      autoFillType: at('fillWithoutFormatting'),
      fillDirection: F().FillDirection.down,
    }),
  probe: (_wb, sh) =>
    [0, 1, 2].map((r) => {
      const st = sh.getStyle(r, 0) || {};
      return [
        sh.getValue(r, 0),
        st.fontWeight ?? null,
        st.backColor ?? null,
        st.foreColor ?? null,
      ];
    }),
});
C('g1.fill_formatting_only', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'x');
    sh.setValue(1, 0, 'keep');
    const st = new (Cls('Style'))();
    st.fontWeight = 'bold';
    st.backColor = '#00ff00';
    sh.setStyle(0, 0, st);
  },
  action: (wb) =>
    execCmd(wb, 'fill', {
      startRange: new (Cls('Range'))(0, 0, 1, 1),
      fillRange: new (Cls('Range'))(1, 0, 2, 1),
      autoFillType: at('fillFormattingOnly'),
      fillDirection: F().FillDirection.down,
    }),
  probe: (_wb, sh) =>
    [0, 1, 2].map((r) => {
      const st = sh.getStyle(r, 0) || {};
      return [sh.getValue(r, 0), st.fontWeight ?? null, st.backColor ?? null];
    }),
});
C('g1.fill_clear_values_type', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 1);
    sh.setValue(1, 0, 'gone');
    sh.setValue(2, 0, 'gone2');
  },
  action: (wb) =>
    execCmd(wb, 'fill', {
      startRange: new (Cls('Range'))(0, 0, 1, 1),
      fillRange: new (Cls('Range'))(1, 0, 2, 1),
      autoFillType: at('clearValues'),
      fillDirection: F().FillDirection.down,
    }),
  probe: (_wb, sh) => [0, 1, 2].map((r) => sh.getValue(r, 0)),
});
C('g1.fill_up', {
  setup: (_wb, sh) => {
    sh.setValue(2, 0, 1);
    sh.setValue(3, 0, 2);
  },
  action: (wb) =>
    execCmd(wb, 'fill', {
      startRange: new (Cls('Range'))(2, 0, 2, 1),
      fillRange: new (Cls('Range'))(0, 0, 2, 1),
      autoFillType: at('copyCells'),
      fillDirection: F().FillDirection.up,
    }),
  probe: (_wb, sh) => [0, 1, 2, 3].map((r) => sh.getValue(r, 0)),
});
C('g1.dragDrop_copy', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'a');
    sh.setValue(0, 1, 'b');
    sh.setValue(1, 0, 'c');
    sh.setValue(1, 1, 3.5);
    sh.setFormula(1, 1, '=A1+0.5');
    const st = new (Cls('Style'))();
    st.fontWeight = 'bold';
    sh.setStyle(0, 0, st);
  },
  action: (wb) =>
    execCmd(wb, 'dragDrop', {
      fromRow: 0,
      fromColumn: 0,
      toRow: 3,
      toColumn: 3,
      rowCount: 2,
      columnCount: 2,
      copy: true,
      insert: false,
      option: Cls('CopyToOptions').all,
    }),
  probe: (_wb, sh) => ({
    grid: [0, 1, 3, 4].map((r) => [0, 1, 3, 4].map((c) => sh.getValue(r, c))),
  }),
});
C('g1.dragDrop_move', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'a');
    sh.setValue(0, 1, 'b');
    sh.setValue(1, 0, 'c');
    sh.setValue(1, 1, 'd');
  },
  action: (wb) =>
    execCmd(wb, 'dragDrop', {
      fromRow: 0,
      fromColumn: 0,
      toRow: 3,
      toColumn: 3,
      rowCount: 2,
      columnCount: 2,
      copy: false,
      insert: false,
      option: Cls('CopyToOptions').all,
    }),
  probe: (_wb, sh) => ({
    grid: [0, 1, 3, 4].map((r) => [0, 1, 3, 4].map((c) => sh.getValue(r, c))),
  }),
});
C('g1.sort_api', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'c');
    sh.setValue(1, 0, 'a');
    sh.setValue(2, 0, 'b');
    sh.setValue(0, 1, 3);
    sh.setValue(1, 1, 1);
    sh.setValue(2, 1, 2);
  },
  action: (_wb, sh) => {
    sh.sortRange(0, 0, 3, 2, true, [{ index: 0, ascending: true }]);
    return 'api';
  },
});
const attachFilter = (sh: any): any => {
  const rf = new (Cls('Filter').HideRowFilter)(new (Cls('Range'))(0, 0, 5, 2));
  if (typeof (sh as any).rowFilter === 'function') (sh as any).rowFilter(rf);
  else (sh as any).rowFilter = rf;
  rf.addFilterItem(
    0,
    new (Cls('ConditionalFormatting.Condition'))(1, {
      compareType: 0,
      expected: 'odd',
    }),
  );
  rf.filter();
  return rf;
};
C('g1.filter_api', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'H1');
    sh.setValue(0, 1, 'H2');
    for (let i = 1; i < 5; i++) {
      sh.setValue(i, 0, i % 2 ? 'odd' : 'even');
      sh.setValue(i, 1, i);
    }
  },
  action: (_wb, sh) => {
    attachFilter(sh);
    return 'api';
  },
  probe: (_wb, sh) => ({ vis: [1, 2, 3, 4].map((r) => sh.getRowVisible(r)) }),
});
C('g1.filter_remove_api', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'H1');
    for (let i = 1; i < 5; i++) {
      sh.setValue(i, 0, i % 2 ? 'odd' : 'even');
      sh.setValue(i, 1, i);
    }
    attachFilter(sh);
  },
  action: (_wb, sh) => {
    const rf =
      typeof (sh as any).rowFilter === 'function'
        ? (sh as any).rowFilter()
        : (sh as any).rowFilter;
    rf.unfilter();
    return 'api';
  },
  probe: (_wb, sh) => ({ vis: [1, 2, 3, 4].map((r) => sh.getRowVisible(r)) }),
});

/* ================= GROUP 2 — structure ================= */

C('g2.addRows_api', {
  setup: (_wb, sh) => {
    sh.setValue(2, 0, 'shift me');
  },
  action: (_wb, sh) => {
    sh.addRows(1, 2);
    return 'api';
  },
});
C('g2.deleteRows_api', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'a');
    sh.setValue(1, 0, 'b');
    sh.setValue(2, 0, 'c');
  },
  action: (_wb, sh) => {
    sh.deleteRows(1, 1);
    return 'api';
  },
});
C('g2.addColumns_api', {
  setup: (_wb, sh) => {
    sh.setValue(0, 2, 'shift me');
  },
  action: (_wb, sh) => {
    sh.addColumns(1, 2);
    return 'api';
  },
});
C('g2.deleteColumns_api', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'a');
    sh.setValue(0, 1, 'b');
    sh.setValue(0, 2, 'c');
  },
  action: (_wb, sh) => {
    sh.deleteColumns(1, 1);
    return 'api';
  },
});
C('g2.hideRows_api', {
  setup: (_wb, sh) => {
    sh.setValue(1, 0, 'hidden');
  },
  action: (_wb, sh) => {
    sh.setRowVisible(1, false);
    return 'api';
  },
});
C('g2.hideColumns_api', {
  setup: (_wb, sh) => {
    sh.setValue(0, 1, 'hidden');
  },
  action: (_wb, sh) => {
    sh.setColumnVisible(1, false);
    return 'api';
  },
});
C('g2.resizeRow_cmd', {
  setup: (_wb, sh) => {
    sh.setRowHeight(0, 30);
  },
  action: (wb) =>
    execCmd(wb, 'resizeRow', { size: 44, rows: [{ firstRow: 1, lastRow: 2 }] }),
  probe: (_wb, sh) => [0, 1, 2].map((r) => sh.getRowHeight(r)),
});
C('g2.resizeRow_rowForm', {
  setup: (_wb, sh) => {
    sh.setRowHeight(0, 30);
  },
  action: (wb) => execCmd(wb, 'resizeRow', { size: 44, rows: [{ row: 1 }] }),
  probe: (_wb, sh) => [0, 1, 2].map((r) => sh.getRowHeight(r)),
});
C('g2.resizeColumn_cmd', {
  setup: (_wb, sh) => {
    sh.setColumnWidth(0, 80);
  },
  action: (wb) =>
    execCmd(wb, 'resizeColumn', {
      size: 120,
      columns: [{ firstCol: 1, lastCol: 2 }],
    }),
  probe: (_wb, sh) => [0, 1, 2].map((c) => sh.getColumnWidth(c)),
});
C('g2.autoFitRow_cmd', {
  setup: (_wb, sh) => {
    sh.setValue(1, 0, 'tall text');
    sh.setValue(1, 1, 'x'.repeat(200));
  },
  action: (wb) => execCmd(wb, 'autoFitRow', { rows: [{ row: 1 }] }),
  probe: (_wb, sh) => [0, 1, 2].map((r) => sh.getRowHeight(r)),
});
C('g2.autoFitColumn_cmd', {
  setup: (_wb, sh) => {
    sh.setValue(0, 1, 'wide column content here');
  },
  action: (wb) => execCmd(wb, 'autoFitColumn', { columns: [{ col: 1 }] }),
  probe: (_wb, sh) => [0, 1, 2].map((c) => sh.getColumnWidth(c)),
});
C('g3.shape_delete_two', {
  setup: (_wb, sh) => {
    const F = Cls('FloatingObjects');
    sh.floatingObjects.add(new F.FloatingObject('shape1', 10, 10, 100, 60));
    sh.floatingObjects.add(new F.FloatingObject('shape2', 120, 10, 100, 60));
  },
  action: (wb) => execCmd(wb, 'deleteFloatingObjects', {}),
  probe: (_wb, sh) => ({
    objs: sh.floatingObjects.all().map((o: any) => o.name()),
  }),
});
C('g3.shape_dragCopy_named', {
  setup: (_wb, sh) => {
    const F = Cls('FloatingObjects');
    const o = new F.FloatingObject('shape1', 10, 10, 100, 60);
    sh.floatingObjects.add(o);
    try {
      o.isSelected(true);
    } catch {
      /* noop */
    }
  },
  action: (wb) =>
    execCmd(wb, 'dragCopyFloatingObjects', {
      floatingObjects: ['shape1'],
      offsetX: 60,
      offsetY: 60,
    }),
  probe: (_wb, sh) => ({
    objs: sh.floatingObjects.all().map((o: any) => o.name()),
  }),
});
C('g2.merge_api', {
  setup: (_wb, sh) => {
    sh.setValue(1, 1, 'merged');
  },
  action: (_wb, sh) => {
    sh.addSpan(1, 1, 2, 2);
    return 'api';
  },
});
C('g2.unmerge_api', {
  setup: (_wb, sh) => {
    sh.addSpan(1, 1, 2, 2);
  },
  action: (_wb, sh) => {
    sh.removeSpan(1, 1);
    return 'api';
  },
});
C('g2.freeze_api', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'frozen');
  },
  action: (_wb, sh) => {
    sh.freezePanes.freezeCells(1, 1, 1, 1);
    return 'api';
  },
});
C('g2.outlineRow_cmd', {
  setup: (_wb, sh) => {
    sh.setValue(2, 0, 'g');
  },
  action: (wb) => execCmd(wb, 'outlineRow', { index: 2, count: 3 }),
  probe: (_wb, sh) => [1, 2, 3, 4, 5].map((r) => sh.getRowOutlineLevel(r)),
});
C('g2.outlineColumn_cmd', {
  setup: (_wb, sh) => {
    sh.setValue(0, 2, 'g');
  },
  action: (wb) => execCmd(wb, 'outlineColumn', { index: 2, count: 3 }),
});
C('g2.addSheet_api', {
  action: (wb) => {
    wb.addSheet(1, new (Cls('Worksheet'))('Extra'));
    return 'api';
  },
});
C('g2.removeSheet_api', {
  setup: (wb) => {
    wb.addSheet(1, new (Cls('Worksheet'))('Extra'));
    wb.setActiveSheetIndex(0);
  },
  action: (wb) => {
    wb.removeSheet(1);
    return 'api';
  },
});
C('g2.renameSheet_cmd', {
  action: (wb) =>
    execCmd(wb, 'renameSheet', {
      sheetName: wb.getActiveSheet().name(),
      name: 'Renamed',
    }),
});
C('g2.moveSheet_cmd', {
  setup: (wb) => {
    wb.addSheet(1, new (Cls('Worksheet'))('Second'));
    wb.setActiveSheetIndex(0);
  },
  action: (wb) =>
    execCmd(wb, 'moveSheet', { sheetName: 'Sheet1', targetIndex: 1 }),
});
C('g2.copySheet_cmd', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'src');
  },
  action: (wb) =>
    execCmd(wb, 'copySheet', {
      sheetName: wb.getActiveSheet().name(),
      targetIndex: 1,
      newName: 'CopyOf',
    }),
});
C('g2.zoom_cmd', {
  action: (wb) => execCmd(wb, 'zoom', { zoomFactor: 1.5 }),
});

C('g2.autoFit_calib', {
  setup: (_wb, sh) => {
    sh.setValue(1, 0, 'plain11');
    const mkStyle = (font?: string, wrap = false): any => {
      const st = new (Cls('Style'))();
      if (font) st.font = font;
      st.wordWrap = wrap;
      return st;
    };
    const st20 = mkStyle('20pt Calibri');
    const stw = mkStyle('11pt Calibri', true);
    sh.setStyle(3, 0, stw);
    sh.setValue(
      3,
      0,
      'aaa bbb ccc ddd eee fff ggg hhh iii jjj kkk lll mmm nnn ooo ppp qqq rrr sss ttt uuu vvv www xxx yyy zzz',
    );
    const stw3 = mkStyle('20pt Calibri', true);
    sh.setStyle(4, 0, stw3);
    sh.setValue(
      4,
      0,
      'aaa bbb ccc ddd eee fff ggg hhh iii jjj kkk lll mmm nnn ooo ppp qqq rrr sss ttt uuu vvv www xxx yyy zzz aaa bbb ccc ddd eee fff ggg',
    );
    sh.setStyle(5, 1, st20);
    sh.setValue(5, 1, 'wide20 text here');
  },
  action: (wb) => {
    execCmd(wb, 'autoFitRow', {
      rows: [{ row: 1 }, { row: 2 }, { row: 3 }, { row: 4 }, { row: 6 }],
    });
    return execCmd(wb, 'autoFitColumn', { columns: [{ col: 5 }] });
  },
  probe: (_wb, sh) => ({
    rows: [1, 2, 3, 4, 6].map((r) => sh.getRowHeight(r)),
    cols: [5].map((c) => sh.getColumnWidth(c)),
  }),
});

/* ================= GROUP 3 — formatting ================= */

C('g3.style_api_font', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'fmt');
  },
  action: (_wb, sh) => {
    const st = new (Cls('Style'))();
    st.fontWeight = 'bold';
    st.fontFamily = 'Arial';
    sh.setStyle(0, 0, st);
    return 'api';
  },
});
C('g3.style_api_fill', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'fmt');
  },
  action: (_wb, sh) => {
    const st = new (Cls('Style'))();
    st.backColor = '#00ff00';
    sh.setStyle(0, 0, st);
    return 'api';
  },
});
C('g3.numberFormat_api', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 1234.5);
  },
  action: (_wb, sh) => {
    sh.setFormatter(0, 0, '#,##0.00');
    return 'api';
  },
});
C('g3.border_api', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'b');
  },
  action: (_wb, sh) => {
    const B = Cls('Border');
    const Ln = Cls('Line');
    sh.setStyle(
      0,
      0,
      new (Cls('Style'))({
        left: new B(1, new Ln(4, '#ff0000')),
        right: new B(1, new Ln(4, '#ff0000')),
      }),
    );
    return 'api';
  },
});
C('g3.cf_add_api', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 5);
  },
  action: (_wb, sh) => {
    const CF = Cls('ConditionalFormatting');
    const rule = new CF.NormalConditionRule(
      CF.RuleType.cellValueRule,
      [new (Cls('Range'))(0, 0, 3, 3)],
      { backColor: '#00FF00' },
      CF.ComparisonOperators.greaterThan,
      3,
    );
    sh.conditionalFormats.addRule(rule);
    return 'api';
  },
});
C('g3.cf_remove_api', {
  setup: (_wb, sh) => {
    const CF = Cls('ConditionalFormatting');
    sh.conditionalFormats.addRule(
      new CF.NormalConditionRule(
        CF.RuleType.cellValueRule,
        [new (Cls('Range'))(0, 0, 3, 3)],
        { backColor: '#00FF00' },
        CF.ComparisonOperators.greaterThan,
        3,
      ),
    );
  },
  action: (_wb, sh) => {
    const all = sh.conditionalFormats.all() || [];
    for (const r of all) sh.conditionalFormats.removeRule(r);
    return 'api';
  },
});
C('g3.dv_add_api', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 4);
  },
  action: (_wb, sh) => {
    const DV = Cls('DataValidation');
    sh.setDataValidator(
      0,
      0,
      1,
      1,
      DV.createNumberValidator(
        Cls('ConditionalFormatting').ComparisonOperators.between,
        1,
        10,
      ),
    );
    return 'api';
  },
});
const putComment = (sh: any, text: string | null): void => {
  if (typeof (sh as any).setComment === 'function') {
    sh.setComment(0, 0, text);
    return;
  }
  const cm = new (Cls('Comments.Comment'))();
  if (text !== null && typeof cm.text === 'function') cm.text(text);
  sh.getCell(0, 0).comment(text === null ? null : cm);
};
C('g3.comment_api', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'c');
  },
  action: (_wb, sh) => {
    putComment(sh, 'hello comment');
    return 'api';
  },
});
C('g3.comment_remove_api', {
  setup: (_wb, sh) => {
    putComment(sh, 'hello comment');
  },
  action: (_wb, sh) => {
    putComment(sh, null);
    return 'api';
  },
});
C('g3.hyperlink_api', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'link text');
  },
  action: (_wb, sh) => {
    sh.setHyperlink(0, 0, {
      text: 'link text',
      link: 'https://example.com',
      tooltip: 'tip',
    });
    return 'api';
  },
});
C('g3.table_add_api', {
  setup: (_wb, sh) => {
    sh.setArray(0, 0, [
      ['a', 'b'],
      [1, 2],
      [3, 4],
    ]);
  },
  action: (_wb, sh) => {
    sh.tables.add('MyTable', 0, 0, 3, 2, 'TableStyleLight1');
    return 'api';
  },
});
C('g3.table_remove_api', {
  setup: (_wb, sh) => {
    sh.setArray(0, 0, [
      ['a', 'b'],
      [1, 2],
      [3, 4],
    ]);
    sh.tables.add('MyTable', 0, 0, 3, 2, 'TableStyleLight1');
  },
  action: (_wb, sh) => {
    const t = sh.tables.findByName('MyTable');
    if (t) sh.tables.remove(t);
    return 'api';
  },
});
C('g3.tableInsertRows_cmd', {
  setup: (_wb, sh) => {
    sh.setArray(0, 0, [
      ['a', 'b'],
      [1, 2],
      [3, 4],
    ]);
    sh.tables.add('MyTable', 0, 0, 3, 2, 'TableStyleLight1');
  },
  action: (wb) =>
    execCmd(wb, 'tableInsertRows', { tableName: 'MyTable', row: 1, count: 2 }),
});
C('g3.tableDeleteColumns_cmd', {
  setup: (_wb, sh) => {
    sh.setArray(0, 0, [
      ['a', 'b'],
      [1, 2],
      [3, 4],
    ]);
    sh.tables.add('MyTable', 0, 0, 3, 2, 'TableStyleLight1');
  },
  action: (wb) =>
    execCmd(wb, 'tableDeleteColumns', {
      tableName: 'MyTable',
      col: 1,
      count: 1,
    }),
});
C('g3.tableResize_cmd', {
  setup: (_wb, sh) => {
    sh.setArray(0, 0, [
      ['a', 'b'],
      [1, 2],
      [3, 4],
    ]);
    sh.setValue(3, 0, 5);
    sh.setValue(3, 1, 6);
    sh.setValue(4, 0, 7);
    sh.setValue(4, 1, 8);
    sh.tables.add('MyTable', 0, 0, 3, 2, 'TableStyleLight1');
  },
  action: (wb) =>
    execCmd(wb, 'tableResize', {
      tableName: 'MyTable',
      resizeToRange: new (Cls('Range'))(0, 0, 5, 2),
    }),
});
C('g3.shape_add_api', {
  action: (_wb, sh) => {
    const F = Cls('FloatingObjects');
    sh.floatingObjects.add(new F.FloatingObject('shape1', 10, 10, 100, 60));
    return 'api';
  },
});
C('g3.shape_move_cmd', {
  setup: (_wb, sh) => {
    const F = Cls('FloatingObjects');
    const o = new F.FloatingObject('shape1', 10, 10, 100, 60);
    sh.floatingObjects.add(o);
    try {
      o.isSelected(true);
    } catch {
      /* noop */
    }
  },
  action: (wb) =>
    execCmd(wb, 'moveFloatingObjects', {
      floatingObjects: ['shape1'],
      offsetX: 40,
      offsetY: 25,
    }),
  probe: (_wb, sh) => ({
    objs: sh.floatingObjects.all().length,
    pos: (() => {
      const o = sh.floatingObjects.get('shape1');
      return o ? [o.x(), o.y()] : null;
    })(),
    sel: sh.getSelections().length,
  }),
});
C('g3.shape_resize_cmd', {
  setup: (_wb, sh) => {
    const F = Cls('FloatingObjects');
    const o = new F.FloatingObject('shape1', 10, 10, 100, 60);
    sh.floatingObjects.add(o);
    try {
      o.isSelected(true);
    } catch {
      /* noop */
    }
  },
  action: (wb) =>
    execCmd(wb, 'resizeFloatingObjects', {
      floatingObjects: ['shape1'],
      width: 140,
      height: 80,
    }),
  probe: (_wb, sh) => ({
    objs: sh.floatingObjects.all().length,
    size: (() => {
      const o = sh.floatingObjects.get('shape1');
      return o ? [o.width(), o.height()] : null;
    })(),
    sel: sh.getSelections().length,
  }),
});
C('g3.shape_delete_cmd', {
  setup: (_wb, sh) => {
    const F = Cls('FloatingObjects');
    const o = new F.FloatingObject('shape1', 10, 10, 100, 60);
    sh.floatingObjects.add(o);
    try {
      o.isSelected(true);
    } catch {
      /* noop */
    }
  },
  action: (wb) => execCmd(wb, 'deleteFloatingObjects', {}),
  probe: (_wb, sh) => ({
    objs: sh.floatingObjects.all().length,
    sel: sh.getSelections().length,
  }),
});
C('g3.shape_dragCopy_cmd', {
  setup: (_wb, sh) => {
    const F = Cls('FloatingObjects');
    const o = new F.FloatingObject('shape1', 10, 10, 100, 60);
    sh.floatingObjects.add(o);
    try {
      o.isSelected(true);
    } catch {
      /* noop */
    }
  },
  action: (wb) =>
    execCmd(wb, 'dragCopyFloatingObjects', { offsetX: 60, offsetY: 60 }),
  probe: (_wb, sh) => ({
    objs: sh.floatingObjects.all().length,
    sel: sh.getSelections().length,
  }),
});

/* ================= GROUP 4 — compound + API-vs-undo probes ================= */

C('g4.setValue_api_stack', {
  action: (_wb, sh) => {
    sh.setValue(0, 0, 'direct');
    sh.setValue(3, 3, 'direct2');
    return 'api';
  },
});
C('g4.insertRows_shifts_table_ribbonless', {
  setup: (_wb, sh) => {
    sh.setArray(2, 0, [
      ['a', 'b'],
      [1, 2],
      [3, 4],
    ]);
    sh.tables.add('MyTable', 2, 0, 4, 2, 'TableStyleLight1');
  },
  action: (_wb, sh) => {
    sh.addRows(1, 2);
    return 'api';
  },
});
C('g4.editCell_multi_then_singleUndo', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'a');
  },
  action: (wb) => {
    execCmd(wb, 'editCell', { row: 0, col: 0, newValue: 'b' });
    return execCmd(wb, 'editCell', { row: 0, col: 1, newValue: 'c' });
  },
});
C('g4.allowUndo_off', {
  setup: (wb) => {
    const o: any = (wb as any).options;
    if (typeof o === 'function') o.call(wb, { allowUndo: false });
    else {
      o.allowUndo = false;
      (wb as any).options = Object.assign({}, o, { allowUndo: false });
    }
  },
  action: (wb) => {
    const o: any = (wb as any).options;
    return {
      readBack:
        typeof o === 'function' ? (o.call(wb) || {}).allowUndo : o.allowUndo,
      ret: execCmd(wb, 'editCell', { row: 0, col: 0, newValue: 'x' }),
    };
  },
});
C('g4.undo_on_empty', {
  action: (wb) => {
    const r = wb.undoManager().undo();
    wb.undoManager().redo();
    return { undoRet: r };
  },
});
C('g4.maxSize_trim', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'a');
  },
  action: (wb) => {
    wb.undoManager().maxSize(1);
    execCmd(wb, 'editCell', { row: 0, col: 0, newValue: 'b' });
    return execCmd(wb, 'editCell', { row: 0, col: 1, newValue: 'c' });
  },
});
C('g4.clear_stack', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'a');
  },
  action: (wb) => {
    execCmd(wb, 'editCell', { row: 0, col: 0, newValue: 'b' });
    wb.undoManager().clear();
    return { cleared: true };
  },
});
C('g4.fromJSON_api', {
  setup: (_wb, sh) => {
    sh.setValue(0, 0, 'a');
  },
  action: (wb) => {
    wb.getActiveSheet().fromJSON({
      name: 'Sheet1',
      data: { dataTable: { 0: { 0: { value: 'z' } } } },
    } as any);
    return 'api';
  },
});

C('g1.editCell_ui_retype', {
  setup: (_wb, sh) => {
    sh.setFormula(1, 1, '=B2*2');
  },
  action: (_wb, sh) => {
    sh.setActiveCell(1, 1);
    sh.startEdit();
    const view: any = (sh as any)._view();
    (view.editor as any).value = '=B2*2';
    sh.endEdit();
    return 'ui';
  },
});

/* ---------- exported chunked entry points (keep each eval small) ---------- */

export const GROUPS: string[][] = [
  Object.keys(cases).filter((n) => n.startsWith('g1.')),
  Object.keys(cases).filter((n) => n.startsWith('g2.')),
  Object.keys(cases).filter((n) => n.startsWith('g3.')),
  Object.keys(cases).filter((n) => n.startsWith('g4.')),
];

export function runCase(name: string): any {
  const c = cases[name];
  if (!c) return { name, err: 'no-case ' + name };
  let wb: any;
  try {
    wb = freshWb();
  } catch (e: any) {
    return { name, err: 'host:' + String(e && e.message) };
  }
  const sh = wb.getActiveSheet();
  try {
    if (c.setup) c.setup(wb, sh);
  } catch (e: any) {
    return { name, err: 'setup:' + String(e && e.message) };
  }
  const base = snap(wb);
  const drop = (s: any): any => ({
    ret: s.ret,
    exec: s.exec,
    dJson: s.dJson,
    dSel: s.dSel,
    um: s.um,
    noOp: s.noOp,
    dBase: s.dBase,
  });
  const readProbe = (): any => {
    try {
      return c.probe ? c.probe(wb, wb.getActiveSheet()) : null;
    } catch (e: any) {
      return 'probeErr:' + String(e && e.message);
    }
  };
  const vsBase = (s: any): any => ({
    dJson: diff(base.json, s.json),
    dSel: diff(base.sel, s.sel),
  });
  const pBase = readProbe();
  let actionRet: any;
  try {
    actionRet = c.action(wb, sh);
  } catch (e: any) {
    actionRet = 'throw:' + String(e && e.message);
  }
  const after = step(wb, null, base.json, base.sel);
  after.exec = actionRet;
  after.dBase = diff(base.json, after.json);
  after.noOp = after.dBase.length === 0;
  const pAfter = readProbe();
  const u1 = step(wb, 'undo', after.json, after.sel);
  const pU1 = readProbe();
  const r1 = step(wb, 'redo', u1.json, u1.sel);
  const pR1 = readProbe();
  const u1b = step(wb, 'undo', r1.json, r1.sel);
  const u2 = step(wb, 'undo', u1b.json, u1b.sel);
  return {
    name,
    baseUm: base.um,
    pBase,
    opts: (() => {
      try {
        const o: any = (wb as any).options;
        return {
          allowUndo:
            typeof o === 'function'
              ? (o.call(wb) || {}).allowUndo
              : o.allowUndo,
        };
      } catch {
        return null;
      }
    })(),
    after: Object.assign(drop(after), { probe: pAfter }),
    u1: Object.assign(drop(u1), { vb: vsBase(u1), probe: pU1 }),
    r1: Object.assign(drop(r1), { vb: vsBase(r1), probe: pR1 }),
    u1b: Object.assign(drop(u1b), { vb: vsBase(u1b) }),
    u2: Object.assign(drop(u2), { vb: vsBase(u2) }),
    flags: {
      actionChanged: after.dBase.length > 0,
      undoRestores: vsBase(u1).dJson.length === 0,
      undoRestoresJsonOnly:
        vsBase(u1).dJson.length === 0 && vsBase(u1).dSel.length > 0,
      undoRestoresSel: vsBase(u1).dSel.length === 0,
      undoStackDelta: after.um.undoLen - base.um.undoLen,
      undoDropsOne: u1.um.undoLen === after.um.undoLen - 1,
      redoRestoresAction:
        r1.dJson.length === 0 &&
        JSON.stringify(r1.json) === JSON.stringify(after.json),
      secondUndoNoOp: u2.ret === false && vsBase(u2).dJson.length === 0,
      u2NoChangeVsU1: u2.dJson.length === 0 && u2.dSel.length === 0,
      canUndoAfterUndo1: u1.um.canUndo,
      canRedoAfterUndo1: u1.um.canRedo,
      canRedoAfterRedo1: r1.um.canRedo,
      redoStackAfterRedo: r1.um.redoLen,
    },
  };
}

export function runGroup(i: number): any {
  const out: any[] = [];
  for (const name of GROUPS[i] || []) {
    try {
      out.push(runCase(name));
    } catch (e: any) {
      out.push({ name, err: String(e && (e.stack || e.message || e)) });
    }
  }
  return out;
}
