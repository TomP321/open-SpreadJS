/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 139 designer/UI battery — runs on the HOSTED Designer workbook on both sides
// (?side=official / ?side=ours). Same script; the playwright driver presses the real
// keyboard chords between the prepare / after / step calls. Records the normalized
// workbook JSON diffs (against the post-setup baseline), the selection/active cell and
// the undo-manager state at action, undo, redo, undo, undo.
import { runCase as battRunCase } from './t139-batt.js';

const S = (): any => (window as any).GC.Spread.Sheets;
const Cls = (path: string): any =>
  path.split('.').reduce((o: any, k: string) => o && o[k], S());
const D = (): any => (window as any).GC.Spread.Sheets.Designer;
const dsn = (): any => (window as any).__designerCompare.designer;
const wb = (): any => (window as any).__designerCompare.spread;
const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const VOLATILE = new Set([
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
    return v.length > 100 ? v.slice(0, 50) + '…len' + v.length : v;
  if (typeof v === 'boolean') return v;
  if (v instanceof Date) return 'DATE:' + v.toISOString();
  if (depth > 22) return 'deep';
  if (Array.isArray(v)) {
    const arr = v.slice(0, 30).map((x) => norm(x, depth + 1));
    if (v.length > 30) arr.push('…len' + v.length);
    return arr;
  }
  const out: any = {};
  for (const k of Object.keys(v).sort()) {
    if (VOLATILE.has(k)) continue;
    out[k] = norm(v[k], depth + 1);
  }
  return out;
}
function cap(v: any): any {
  let s: any;
  try {
    s = JSON.stringify(v);
  } catch {
    s = '"unserializable"';
  }
  if (s === undefined) return '"undefined"';
  return s.length > 100 ? s.slice(0, 80) + '…L' + s.length : s;
}
function flatDiff(
  a: any,
  b: any,
  tokens: (string | number)[],
  out: any[][],
): void {
  if (out.length > 60) {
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
    for (const k of keys) flatDiff(a[k], b[k], tokens.concat([k]), out);
    return;
  }
  out.push([
    tokens.join('.'),
    b === undefined ? '(missing)' : cap(b),
    a === undefined ? 'added' : '',
  ]);
}
const diff = (a: any, b: any): any[][] => {
  const out: any[][] = [];
  flatDiff(a, b, [], out);
  return out;
};

function snap(): any {
  const w = wb();
  const sh = w.getActiveSheet();
  const m = w.undoManager();
  const us = m.getUndoStack() || [],
    rs = m.getRedoStack() || [];
  return {
    json: norm(w.toJSON()),
    sel: (sh.getSelections() || []).map((x: any) => [
      x.row,
      x.col,
      x.rowCount,
      x.colCount,
    ]),
    active: [sh.getActiveRowIndex(), sh.getActiveColumnIndex()],
    um: {
      canUndo: m.canUndo(),
      canRedo: m.canRedo(),
      undoLen: us.length,
      redoLen: rs.length,
      cmds: us.map((x: any) =>
        x && typeof x.cmd === 'string' ? x.cmd : '<none>',
      ),
    },
  };
}

/* The Designer may rebuild after fromJSON; re-assert the contract selection (t135 pattern). */
async function assertSel(
  row: number,
  col: number,
  rowCount: number,
  colCount: number,
): Promise<any> {
  for (let i = 0; i < 10; i++) {
    await delay(100);
    try {
      const sh = wb().getActiveSheet();
      sh.setActiveCell(row, col);
      sh.setSelection(row, col, rowCount, colCount);
      const got = sh.getSelections() || [];
      if (
        got.length === 1 &&
        got[0].row === row &&
        got[0].col === col &&
        got[0].rowCount === rowCount &&
        got[0].colCount === colCount
      )
        break;
    } catch {
      /* retry */
    }
  }
  return selNow();
}
const selNow = (): any => {
  try {
    const sh = wb().getActiveSheet();
    return {
      sel: (sh.getSelections() || []).map((x: any) => [
        x.row,
        x.col,
        x.rowCount,
        x.colCount,
      ]),
      active: [sh.getActiveRowIndex(), sh.getActiveColumnIndex()],
    };
  } catch {
    return null;
  }
};

const baseContract = (): any => {
  const w = new (Cls('Workbook'))();
  const sh = w.getActiveSheet();
  sh.name('Data');
  sh.setArray(0, 0, [
    ['Region', 'Q1', 'Q2'],
    ['North', 120, 135],
    ['South', 90, 105],
  ]);
  sh.setFormula(3, 1, '=SUM(B2:B3)');
  const st = new (Cls('Style'))();
  st.fontWeight = 'bold';
  sh.setStyle(0, 1, st);
  const j = w.toJSON();
  for (const k of ['editLength', 'undoEditLength', 'redoEditLength'])
    delete (j as any)[k];
  w.destroy();
  return j;
};

export interface DsnCase {
  setup?: (w: any, sh: any) => void;
  run?: (w: any, sh: any) => void;
  afterKeys?: (w: any, sh: any) => any;
  sel?: [number, number, number, number];
}
const cases: Record<string, DsnCase> = {};
const C = (name: string, c: DsnCase): void => {
  cases[name] = c;
};

const execDesignerCommand = (name: string, args?: any): any => {
  try {
    const command = D().getCommand(name);
    if (!command || typeof command.execute !== 'function')
      return 'no-command:' + name;
    const r = command.execute(dsn(), name, args ?? {}, {});
    return r === undefined
      ? null
      : (() => {
          try {
            return JSON.parse(JSON.stringify(r));
          } catch {
            return String(typeof r);
          }
        })();
  } catch (e: any) {
    return 'throw:' + String(e && e.message);
  }
};
const probeDesignerCommands = (): any => {
  const names = [
    'undo',
    'redo',
    'insertSheetRows',
    'insertSheetColumns',
    'deleteSheetRows',
    'deleteSheetColumns',
    'hideRows',
    'unHideRows',
    'insertCells',
    'deleteCells',
    'sortAscend',
    'sortDescend',
    'filterColumn',
  ];
  const out: Record<string, string> = {};
  for (const n of names) {
    try {
      const c = D().getCommand(n);
      out[n] = c && typeof c.execute === 'function' ? 'ok' : String(typeof c);
    } catch (e: any) {
      out[n] = 'err:' + String(e && e.message).slice(0, 40);
    }
  }
  return out;
};

/* ---- designer-command cases (no keyboard) ---- */
C('dsn.insertRows', {
  sel: [1, 0, 1, 1],
  run: (_w) => execDesignerCommand('insertSheetRows'),
});
C('dsn.deleteRows', {
  setup: (w, sh) => {
    sh.setValue(9, 0, 'keep');
  },
  sel: [1, 0, 1, 1],
  run: (_w) => execDesignerCommand('deleteSheetRows'),
});
C('dsn.insertColumns', {
  sel: [0, 1, 1, 1],
  run: (_w) => execDesignerCommand('insertSheetColumns'),
});
C('dsn.deleteColumns', {
  sel: [0, 1, 1, 1],
  run: (_w) => execDesignerCommand('deleteSheetColumns'),
});
C('dsn.hideRows', {
  sel: [1, 0, 1, 1],
  run: (_w) => execDesignerCommand('hideRows'),
});
C('dsn.deleteCells', {
  setup: (w, sh) => {
    sh.setValue(1, 0, 'gone');
  },
  sel: [1, 0, 1, 1],
  run: (_w) => execDesignerCommand('deleteCells'),
});
C('dsn.insertRows_table', {
  setup: (w, sh) => {
    sh.setArray(2, 0, [
      ['a', 'b'],
      [1, 2],
      [3, 4],
    ]);
    sh.tables.add('MyTable', 2, 0, 4, 2, 'TableStyleLight1');
  },
  sel: [1, 0, 1, 1],
  run: (_w) => execDesignerCommand('insertSheetRows'),
});
C('ui.ribbon_undo', { sel: [6, 6, 1, 1] });

/* ---- keyboard-chord cases: the driver presses the keys between prepare and after ---- */
C('ui.copy_paste_block', {
  setup: (w, sh) => {
    sh.setValue(6, 6, 'cp1');
    sh.setValue(6, 7, 12);
    sh.setFormula(7, 7, '=B8*2');
    sh.setValue(9, 9, 'target');
  },
  run: (w, sh) => {
    sh.setSelection(6, 6, 2, 2);
  },
  afterKeys: (w, sh) => {
    sh.setSelection(10, 10, 1, 1);
  },
});
C('ui.cut_paste_block', {
  setup: (w, sh) => {
    sh.setValue(6, 6, 'cut1');
    sh.setValue(6, 7, 21);
    sh.setValue(10, 10, 'target');
  },
  run: (w, sh) => {
    sh.setSelection(6, 6, 1, 2);
  },
  afterKeys: (w, sh) => {
    sh.setSelection(10, 10, 1, 1);
  },
});
C('ui.paste_over_range', {
  setup: (w, sh) => {
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 2; c++) sh.setValue(6 + r, 6 + c, r + ':' + c);
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 2; c++) sh.setValue(10 + r, 10 + c, 'T' + r + c);
  },
  run: (w, sh) => {
    sh.setSelection(6, 6, 2, 2);
  },
  afterKeys: (w, sh) => {
    sh.setSelection(10, 10, 2, 2);
  },
});
C('ui.type_enter', { sel: [5, 5, 1, 1] });
C('ui.type_enter_same', {
  setup: (w, sh) => {
    sh.setValue(5, 5, 123);
  },
  sel: [5, 5, 1, 1],
});
C('ui.delete_key', {
  setup: (w, sh) => {
    sh.setValue(6, 6, 'a');
    sh.setValue(6, 7, 'b');
    sh.setValue(7, 6, 'c');
  },
  sel: [6, 6, 2, 2],
});
C('ui.ctrl_d_fill', {
  setup: (w, sh) => {
    sh.setValue(6, 6, 7);
  },
  sel: [6, 6, 3, 1],
});
C('ui.ctrl_b_bold', {
  setup: (w, sh) => {
    sh.setValue(6, 6, 'bold me');
    sh.setValue(6, 7, 'too');
  },
  sel: [6, 6, 1, 2],
});
C('ui.ctrl_z_chord', {
  setup: (w, sh) => {
    sh.setValue(5, 5, 'via-edit');
  },
  sel: [5, 5, 1, 1],
});

export type ChordRunner = (keys: string[]) => Promise<void>;

export async function dsnPrepare(name: string): Promise<any> {
  const c = cases[name];
  if (!c) return { name, err: 'no-case' };
  const w = wb();
  try {
    const json = JSON.parse(JSON.stringify(baseContract()));
    w.fromJSON(json);
    try {
      const m = w.undoManager();
      m.clear();
    } catch {
      /* noop */
    }
  } catch (e: any) {
    return { name, err: 'reset:' + String(e && e.message) };
  }
  try {
    if (c.setup) c.setup(w, w.getActiveSheet());
  } catch (e: any) {
    return { name, err: 'setup:' + String(e && e.message) };
  }
  const sel = c.sel ?? [0, 0, 1, 1];
  const selBack = await assertSel(sel[0], sel[1], sel[2], sel[3]);
  const base = snap();
  (window as any).__t139d = { name, base, after: null };
  return { name, init: true, selBack, baseUm: base.um };
}

/** Runs the case's non-keyboard action (designer commands) — call BEFORE pressing keys. */
export function dsnRun(name: string): any {
  const st = (window as any).__t139d;
  if (!st || st.name !== name) return { name, err: 'not-prepared' };
  const c = cases[name];
  let ret: any = null;
  try {
    if (c.run) ret = c.run(wb(), wb().getActiveSheet());
  } catch (e: any) {
    ret = 'throw:' + String(e && e.message);
  }
  return { ret };
}

export async function dsnAfter(name: string): Promise<any> {
  const st = (window as any).__t139d;
  if (!st || st.name !== name) return { name, err: 'not-prepared' };
  await delay(150);
  const s = snap();
  st.after = s;
  return {
    dJson: diff(st.base.json, s.json),
    dSel: diff(st.base.sel, s.sel),
    um: s.um,
  };
}

export function dsnStep(op: 'undo' | 'redo'): any {
  const st = (window as any).__t139d;
  if (!st || !st.after) return { err: 'no-state' };
  const w = wb();
  const ret = op === 'undo' ? w.undoManager().undo() : w.undoManager().redo();
  const s = snap();
  const prev = st.lastJson ?? st.after.json,
    prevSel = st.lastSel ?? st.after.sel,
    prevAfter = st.after.json;
  st.lastJson = s.json;
  st.lastSel = s.sel;
  return {
    op: 'um:' + op,
    ret,
    dStep: diff(prev, s.json),
    dStepSel: diff(prevSel, s.sel),
    dBase: diff(st.base.json, s.json),
    dBaseSel: diff(st.base.sel, s.sel),
    dAfter: diff(prevAfter, s.json),
    um: s.um,
  };
}

/** Same step but driven through the Designer's own `undo`/`redo` command (the ribbon path). */
export function dsnRibbon(op: 'undo' | 'redo'): any {
  const st = (window as any).__t139d;
  if (!st || !st.after) return { err: 'no-state' };
  const ret = execDesignerCommand(op);
  const s = snap();
  const prev = st.lastJson ?? st.after.json,
    prevSel = st.lastSel ?? st.after.sel,
    prevAfter = st.after.json;
  st.lastJson = s.json;
  st.lastSel = s.sel;
  return {
    op: 'ribbon:' + op,
    ret,
    dStep: diff(prev, s.json),
    dStepSel: diff(prevSel, s.sel),
    dBase: diff(st.base.json, s.json),
    dBaseSel: diff(st.base.sel, s.sel),
    dAfter: diff(prevAfter, s.json),
    um: s.um,
  };
}

export function dsnAfterKeys(_name: string): any {
  const st = (window as any).__t139d;
  const c = cases[st?.name];
  if (!c || !c.afterKeys) return null;
  try {
    return c.afterKeys(wb(), wb().getActiveSheet());
  } catch (e: any) {
    return 'err:' + String(e && e.message);
  }
}

export function runDsn(name: string): any {
  const c = cases[name];
  if (!c) return { name, err: 'no-case' };
  const w = wb();
  try {
    const j = JSON.parse(JSON.stringify(baseContract()));
    w.fromJSON(j);
    w.undoManager().clear();
  } catch (e: any) {
    return { name, err: 'reset:' + String(e && e.message) };
  }
  try {
    if (c.setup) c.setup(w, w.getActiveSheet());
  } catch (e: any) {
    return { name, err: 'setup:' + String(e && e.message) };
  }
  const sel = c.sel ?? [0, 0, 1, 1];
  try {
    const sh = w.getActiveSheet();
    sh.setActiveCell(sel[0], sel[1]);
    sh.setSelection(sel[0], sel[1], sel[2], sel[3]);
  } catch {
    /* noop */
  }
  const base = snap();
  let ret: any = null;
  try {
    if (c.run) ret = c.run(w, w.getActiveSheet());
  } catch (e: any) {
    ret = 'throw:' + String(e && e.message);
  }
  const after = snap();
  const steps: any[] = [];
  let prev = after;
  for (const op of ['undo', 'redo', 'undo', 'undo']) {
    const r = op === 'undo' ? w.undoManager().undo() : w.undoManager().redo();
    const s = snap();
    steps.push({
      op,
      ret: r,
      dStep: diff(prev.json, s.json),
      dStepSel: diff(prev.sel, s.sel),
      dBase: diff(base.json, s.json),
      dBaseSel: diff(base.sel, s.sel),
      dAfter: diff(after.json, s.json),
      um: s.um,
    });
    prev = s;
  }
  return {
    name,
    baseUm: base.um,
    after: {
      dBase: diff(base.json, after.json),
      dSel: diff(base.sel, after.sel),
      um: after.um,
      ret,
    },
    steps,
  };
}

export function commandsAvailable(): any {
  return probeDesignerCommands();
}

/* The core command battery re-exported so the same page can run both phases. */
export { battRunCase };
