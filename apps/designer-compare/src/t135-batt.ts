/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 135 dev-only battery: run EVERY ribbon command reachable from the main tabs
// on BOTH sides (?side=official / ?side=ours) with the same script, and compare the
// resulting workbook. Command names are read from the runtime config through the
// public API (`GC.Spread.Sheets.Designer.DefaultConfig.ribbon` — structure only).
// Each command runs on a freshly prepared workbook (values + a formula + selection
// A1:C5) through `getCommand(name).execute(designer, name, args, event)` — the same
// path a ribbon click takes. We capture before/after command state, the workbook
// JSON as a flat diff against the tab's base snapshot, the selection, the active
// sheet and any dialog/menu left open. Results live in localStorage
// (`t135-<side>-<tab>`) so `compare(tab)` run in either frame diffs the two sides
// and reports the first JSON path per difference.

export const TABS = [
  'home',
  'insert',
  'formulas',
  'data',
  'view',
  'settings',
  'pageLayout',
] as const;

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const side = (): string =>
  location.search.indexOf('side=official') >= 0 ? 'official' : 'ours';
const G = (): any => (window as any).GC;
const D = (): any => G().Spread.Sheets.Designer;
const dsn = (): any => (window as any).__designerCompare.designer;
const key = (s: string, tab: string) => 't135-' + s + '-' + tab;

/* ---------- normalisation ---------- */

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

function norm(v: any, depth = 0, ids?: Map<string, string>): any {
  if (v === null || v === undefined) return null;
  if (typeof v === 'function') return 'fn';
  if (typeof v === 'number') return isFinite(v) ? v : String(v);
  if (typeof v === 'string')
    return v.length > 120 ? v.slice(0, 60) + '…len' + v.length : v;
  if (typeof v === 'boolean') return v;
  if (v instanceof Date) return 'DATE:' + v.toISOString();
  if (depth > 24) return 'deep';
  if (Array.isArray(v)) {
    const arr = v.slice(0, 20).map((x) => norm(x, depth + 1, ids));
    if (v.length > 20) arr.push('…len' + v.length);
    return arr;
  }
  const out: any = {};
  // TASK 144: `axId`/`crossAx` are axis IDENTIFIERS — the trial draws a fresh random 8-digit
  // number for every inserted chart (measured across all 29 axes-bearing chart keys, and
  // across the two independent full runs: values never repeat, structure always does). Like
  // the VOLATILE `id`, the value is not command behaviour; canonicalise each distinct id to
  // its first-occurrence index so the axId<->crossAx PAIRING (which IS behaviour) stays checked.
  const axisId = (value: any): string => {
    const map = (ids ??= new Map<string, string>());
    const k = String(value);
    let got = map.get(k);
    if (!got) {
      got = 'ax' + map.size;
      map.set(k, got);
    }
    return got;
  };
  // TASK 135 v9: sort object keys so the comparison is JSON-order-independent — the
  // official and ours serialise the same model with different member order (e.g. a cell
  // style as {hAlign,vAlign,cellType} vs {cellType,hAlign,vAlign}), which is not a real
  // behaviour difference.
  for (const k of Object.keys(v).sort()) {
    if (VOLATILE_KEYS.has(k)) continue;
    if (k === 'axId' || k === 'crossAx') {
      out[k] = axisId(v[k]);
      continue;
    }
    out[k] = norm(v[k], depth + 1, ids);
  }
  return out;
}

/* ---------- workbook contract + state snapshots ---------- */

function makeWorkbook(): any {
  const S = G().Spread.Sheets;
  const wb = new S.Workbook();
  const sh = wb.getActiveSheet();
  sh.name('Data');
  sh.setArray(0, 0, [
    ['Region', 'Q1', 'Q2'],
    ['North', 120, 135],
    ['South', 90, 105],
    ['East', 75, 80],
    ['West', 110, 115],
  ]);
  sh.setFormula(5, 0, '=SUM(B2:B5)');
  sh.setColumnWidth(0, 110);
  sh.setActiveCell(0, 0);
  sh.setSelection(0, 0, 5, 3, S.SheetArea.user);
  return wb;
}

/* Reset = load the contract JSON into the LIVE workbook (the one the Designer owns).
 * Official `designer.setWorkbook()` throws on this build, and a detached Workbook is
 * not picked up by every command, so we keep the boot workbook and re-load its content.
 * `first` also seeds the tab's base JSON (the pristine state). */
async function reset(baseJson: any, first: boolean): Promise<any> {
  // Drop the "editLength"/"undoEditLength"/"redoEditLength" counters from the reloaded
  // JSON: they record how many edits the PREVIOUS command made, so keeping them would
  // smear one command's result onto the next command's base snapshot (the undo-counter
  // fields are in VOLATILE_KEYS, i.e. not part of the compared workbook state anyway).
  // Also drop the undo/redo STACK itself: it is not serialized into the compared JSON
  // but it IS kept in memory, and a command that toggles sheet states (e.g.
  // protectSheet) runs its toggle against the previous command's stack entry, leaving
  // the visible state wrong while the JSON looks reset (battery v6: protectSheet).
  const fresh = (json: any) => {
    const c = JSON.parse(JSON.stringify(json));
    for (const k of ['editLength', 'undoEditLength', 'redoEditLength'])
      delete c[k];
    return c;
  };
  const wb = dsn().getWorkbook();
  let err = null;
  try {
    if (first) {
      wb.fromJSON(fresh(makeWorkbook().toJSON()));
    } else {
      wb.fromJSON(fresh(baseJson));
    }
    wb.changeUndoType('none');
    try {
      wb.undo();
    } catch {
      /* undoStack may be absent on this build */
    }
    wb.changeUndoType('undo');
  } catch (e: any) {
    err = String(e && e.message).slice(0, 120);
  }
  // Hard guarantee: the compared state starts at the base JSON's counters. fromJSON +
  // an empty stack can still leave nonzero counters on either side (they are
  // VOLATILE_KEYS for the JSON compare but flow into the recorded snapshot), and a
  // nonzero start would make every command's *_len_after_absolute pseudo-path differ.
  try {
    const j: any = wb.toJSON();
    for (const k of ['editLength', 'undoEditLength', 'redoEditLength'])
      delete j[k];
    wb.fromJSON(j);
  } catch {
    /* keep going: the counters stay as they are */
  }
  // The Designer may rebuild after fromJSON and clear the sheet selection; re-assert
  // it until stable (like a user clicking the range after opening a file) and report
  // what we finally read back so a broken contract is visible in the run data.
  const S = G().Spread.Sheets;
  let sel: any = null;
  // Contract: setActiveCell FIRST — the official collapses an existing range selection
  // to the active cell when setActiveCell runs after setSelection.
  for (let i = 0; i < 12; i++) {
    await delay(100);
    try {
      const sh = wb.getActiveSheet();
      sh.setActiveCell(0, 0);
      sh.setSelection(0, 0, 5, 3, S.SheetArea.user);
      const got = sh.getSelections() || [];
      sel = got.map((x: any) => [x.row, x.col, x.rowCount, x.colCount]);
      if (
        sel.length === 1 &&
        sel[0][0] === 0 &&
        sel[0][1] === 0 &&
        sel[0][2] === 5 &&
        sel[0][3] === 3 &&
        sh.getActiveRowIndex() === 0 &&
        sh.getActiveColumnIndex() === 0
      )
        break;
    } catch {
      /* retry */
    }
  }
  return { err, sel };
}

function snapshot(): any {
  const d = dsn();
  const wb = d.getWorkbook();
  let sh: any = null;
  try {
    sh = wb.getActiveSheet();
  } catch {
    /* ignore */
  }
  const out: any = {};
  try {
    out.json = norm(wb.toJSON());
  } catch (e: any) {
    out.json = 'ERR ' + String(e && e.message);
  }
  try {
    out.active = sh ? sh.name() : null;
  } catch {
    out.active = null;
  }
  try {
    out.sel = (sh.getSelections() || []).map((s: any) => [
      s.row,
      s.col,
      s.rowCount,
      s.colCount,
    ]);
  } catch (e: any) {
    out.sel = 'ERR ' + String(e && e.message);
  }
  try {
    out.activeCell = [sh.getActiveRowIndex(), sh.getActiveColumnIndex()];
  } catch {
    out.activeCell = null;
  }
  return out;
}

/* ---------- flat diff of the JSON against the tab base ---------- */

function capVal(v: any): any {
  let s: any;
  try {
    s = JSON.stringify(v);
  } catch {
    s = '"unserializable"';
  }
  if (s === undefined) return '"undefined"';
  return s.length > 160 ? s.slice(0, 140) + '…L' + s.length : s;
}

function flattenDiff(
  a: any,
  b: any,
  tokens: (string | number)[],
  out: any[][],
): void {
  if (out.length > 150) {
    if (out[out.length - 1][0][0] !== '@overflow')
      out.push([['@overflow'], String(out.length), '']);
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
    for (const k of keys) flattenDiff(a[k], b[k], tokens.concat([k]), out);
    return;
  }
  out.push([
    tokens,
    b === undefined ? '"(missing)"' : capVal(b),
    b === undefined ? 'missAfter' : a === undefined ? 'missBase' : '',
  ]);
}

function getIn(
  obj: any,
  tokens: (string | number)[],
): { found: boolean; value: any } {
  let cur = obj;
  for (const t of tokens) {
    if (cur === null || cur === undefined || typeof cur !== 'object')
      return { found: false, value: undefined };
    if (!(t in cur)) return { found: false, value: undefined };
    cur = cur[t];
  }
  return { found: true, value: cur };
}

function cleanCls(s: string): string {
  return (s || '')
    .toString()
    .replace(/[0-9a-f]{6,}/gi, 'H')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 90);
}

function overlayState(): any {
  const vis = (e: any) => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  // TASK 135 v7: one overlay root per side — the official renders every dialog into a
  // single persistent `#ui-modal-root` container (empty = closed), and both our message
  // box and our custom dialogs portal into the same wrapper element. Counting containers
  // as dialogs gave every side a phantom dialogCount>=1 on a clean sheet (battery v6:
  // all 255 home commands preOverlays 0->1), which then cascaded into 100+ pseudo-diffs
  // through dismissOverlays. An overlay is OPEN iff a real dialog node or a menu is present.
  const modalRoots = Array.from(
    document.querySelectorAll('#ui-modal-root'),
  ).filter((e: any) => e.children.length > 0);
  const dialogs = Array.from(
    document.querySelectorAll(
      '.gc-designer-dialog, .gc-designer-message-box, .gcv-dialog',
    ),
  )
    .filter(vis)
    .map((e: any) => ({
      cls: cleanCls(e.className),
      title: (
        (
          e.querySelector(
            '.gc-dialog-title, .gc-designer-dialog-title, .gcv-title-bar',
          ) || {}
        ).textContent || ''
      )
        .trim()
        .slice(0, 40),
    }));
  const menus = Array.from(
    document.querySelectorAll(
      ".gc-designer-ribbon-dropdown, .gcv-menu, [gC-ui-menu], [ui-role='menu']",
    ),
  ).filter(vis);
  const overlayCount = dialogs.length + menus.length;
  // dialogCount/menuCount must stay in the record so a real dialog (openWorkbook,
  // about, …) is still compared; a bare container wrapper never counts as a dialog.
  const dialogCount =
    Math.min(dialogs.length, modalRoots.length) || (dialogs.length ? 1 : 0);
  return {
    dialogCount,
    dialogs: dialogs.slice(0, 3),
    menuCount: menus.length,
    overlayCount,
    open: overlayCount > 0,
  };
}

const escapeKey = () =>
  document.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Escape',
      keyCode: 27,
      which: 27,
      bubbles: true,
      cancelable: true,
      view: window,
    }),
  );

async function dismissOverlays(): Promise<void> {
  for (let i = 0; i < 4; i++) {
    if (!overlayState().open) return;
    escapeKey();
    await delay(150);
    // Close anything still visible via its X button; official and ours agree on the
    // close-button class names, so the same sweep works on both sides.
    const nodes = Array.from(
      document.querySelectorAll(
        ".gc-designer-dialog, .gc-designer-message-box, .gcv-dialog, .gcv-menu, [gC-ui-menu], [ui-role='menu']",
      ),
    ).filter((e: any) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    for (const el of nodes) {
      const btn =
        el.querySelector(
          '.gc-designer-dialog-close-button, .gc-designer-dialog-close-icon, .gcv-title-bar-menu-icon',
        ) ||
        (el.matches(".gcv-menu, [gC-ui-menu], [ui-role='menu']") ? el : null);
      if (!btn) continue;
      ['mousedown', 'mouseup', 'click'].forEach((t) =>
        btn.dispatchEvent(
          new MouseEvent(t, { bubbles: true, cancelable: true, view: window }),
        ),
      );
      await delay(80);
    }
    await delay(120);
  }
}

function normState(raw: any): any {
  if (raw === null || raw === undefined)
    return { value: null, enabled: true, checked: false, visible: true };
  if (typeof raw !== 'object')
    return { value: null, enabled: true, checked: !!raw, visible: true };
  const r = raw as any;
  return {
    value: r.value === undefined ? null : norm(r.value),
    enabled: r.enabled === undefined ? true : !!r.enabled,
    checked: r.checked === undefined ? false : !!r.checked,
    visible: r.visible === undefined ? true : !!r.visible,
  };
}

/* Both sides expose the command-state contract through `ICommand.getState(designer)`
 * (public designer d.ts). Read it the same way on official and ours. */
function cmdState(name: string): any {
  let cmd: any = null;
  try {
    cmd = D().getCommand(name);
  } catch {
    return { noState: true };
  }
  if (!cmd || typeof cmd.getState !== 'function') return { noState: true };
  try {
    return normState(cmd.getState(dsn()));
  } catch (e: any) {
    return 'ERR ' + String(e && e.message).slice(0, 100);
  }
}

/* ---------- command enumeration from the public config (structure only) ---------- */

export function listCommands(tab: string): string[] {
  const cfg = D().DefaultConfig;
  const ribbon = Array.isArray(cfg.ribbon)
    ? cfg.ribbon
    : (cfg.ribbon && cfg.ribbon.panels) || [];
  const panel: any = ribbon.find((t: any) => t.id === tab);
  const out: string[] = [];
  const seen = new Set<string>();
  const push = (n?: string) => {
    if (n && n !== 'separator' && !seen.has(n)) {
      seen.add(n);
      out.push(n);
    }
  };
  const walk = (n: any) => {
    if (!n) return;
    if (typeof n === 'string') {
      push(n);
      return;
    }
    if (typeof n !== 'object') return;
    if (n.type === 'separator' || n.visible === false) return;
    if (typeof n.command === 'string') push(n.command);
    if (Array.isArray(n.commands)) n.commands.forEach(walk);
    if (Array.isArray(n.children)) n.children.forEach(walk);
    if (n.commandGroup) walk(n.commandGroup);
  };
  (panel && panel.buttonGroups ? panel.buttonGroups : []).forEach(walk);
  return out;
}

/* ---------- per-command execution ---------- */

async function execOne(baseJson: any, name: string): Promise<any> {
  const rec: any = {};
  let cmd: any = null;
  try {
    cmd = D().getCommand(name);
  } catch (e: any) {
    rec.getErr = String(e && e.message).slice(0, 120);
  }
  rec.has = !!cmd;
  if (!cmd) return rec;
  rec.type = cmd.type === undefined ? null : String(cmd.type);
  rec.hasExec = typeof cmd.execute === 'function';
  rec.hasGetState = typeof cmd.getState === 'function';
  rec.preState = cmdState(name);
  rec.preOverlays = overlayState();
  if (!rec.hasExec) return rec;
  const d = dsn();
  try {
    rec.canExec = cmd.canExecute ? cmd.canExecute(d, name) : null;
  } catch (e: any) {
    rec.canExec = 'ERR ' + String(e && e.message).slice(0, 100);
  }
  try {
    cmd.execute(d, name, {}, undefined);
    rec.err = null;
  } catch (e: any) {
    rec.err = String(e && e.message).slice(0, 160);
  }
  await delay(300);
  rec.postOverlays = overlayState();
  const snap = snapshot();
  // TASK 144 debug capture (dev-only): full normalized JSON per command, kept on
  // `window` only — never stored in the compared record, so compare() is unaffected.
  try {
    const w = ((window as any).__T135_FULL = (window as any).__T135_FULL || {});
    w[name] = {
      json: snap.json,
      err: rec.err,
      dialogs: (rec.postOverlays && rec.postOverlays.dialogs) || [],
    };
  } catch {
    /* ignore */
  }
  // `diff` is built by flattenDiff and flows into rec.after.diff (used by the compare);
  // it is not read here.
  const diff: any[][] = [];
  try {
    flattenDiff(baseJson, snap.json, [], diff);
  } catch (e: any) {
    diff.push([['jsonErr'], String(e && e.message)]);
  }
  void diff;
  rec.after = {
    sel: snap.sel,
    active: snap.active,
    activeCell: snap.activeCell,
    diff,
  };
  rec.postState = cmdState(name);
  // environment hygiene: undo a state toggle the command just made (checkbox-type
  // commands whose `checked` flipped) — like a user toggling it back; the captured
  // postState/after above is the command's real effect either way.
  if (
    rec.type === 'checkbox' &&
    rec.preState &&
    rec.postState &&
    !rec.preState.noState &&
    !rec.postState.noState &&
    rec.preState.checked !== rec.postState.checked
  ) {
    try {
      cmd.execute(d, name, {}, undefined);
    } catch {
      /* ignore */
    }
    await delay(150);
  }
  await dismissOverlays();
  return rec;
}

/* ---------- battery entry points (chunked so each eval stays quick) ---------- */

export async function runChunk(
  tab: string,
  offset = 0,
  limit = 12,
): Promise<any> {
  const names = listCommands(tab);
  // Deterministic command order: the official and ours must iterate the SAME order
  // (config tree order differs slightly between the two configs — battery v6: merge
  // commands first-differed only because one config listed them before the others).
  names.sort();
  const k = key(side(), tab);
  const w: any = ((window as any).__T135 = (window as any).__T135 || {});
  let out: any = w[k] || JSON.parse(localStorage.getItem(k) || 'null');
  if (!out) {
    await reset(null, true);
    const base = snapshot();
    out = {
      tab,
      side: side(),
      commands: names,
      baseJson: base.json,
      baseSnap: {
        sel: base.sel,
        active: base.active,
        activeCell: base.activeCell,
      },
      results: {},
    };
  }
  w[k] = out;
  out.commands = names;
  const slice = names.slice(offset, offset + limit);
  for (const n of slice) {
    const rs = await reset(out.baseJson, false);
    const rec = await execOne(out.baseJson, n);
    rec.reset = rs;
    out.results[n] = rec;
    saveBest(k, out);
  }
  return {
    tab,
    side: side(),
    done: Object.keys(out.results).length,
    total: names.length,
    remaining: names.slice(offset + slice.length).length,
    bytes: (localStorage.getItem(k) || '').length,
  };
}

/* TASK 144 r2: run only the LISTED commands of a tab (iterating the same deterministic
 * order as runChunk) — for fast targeted verification of one cause group. The returned
 * `dump` uses `commands = subset` so compare() reports exactly the subset. */
export async function runSubset(tab: string, list: string[]): Promise<any> {
  const names = listCommands(tab);
  names.sort();
  const wanted = names.filter((n: string) => list.indexOf(n) >= 0);
  const k = key(side(), tab);
  const w: any = ((window as any).__T135 = (window as any).__T135 || {});
  let out: any = w[k] || JSON.parse(localStorage.getItem(k) || 'null');
  if (!out || !out.baseJson) {
    await reset(null, true);
    const base = snapshot();
    out = {
      tab,
      side: side(),
      commands: names,
      baseJson: base.json,
      baseSnap: {
        sel: base.sel,
        active: base.active,
        activeCell: base.activeCell,
      },
      results: {},
    };
  }
  out.commands = wanted;
  w[k] = out;
  for (const n of wanted) {
    const rs = await reset(out.baseJson, false);
    const rec = await execOne(out.baseJson, n);
    rec.reset = rs;
    out.results[n] = rec;
  }
  saveBest(k, out);
  const all: any = (window as any).__T135_FULL || {};
  const full: any = {};
  for (const n of wanted) if (all[n]) full[n] = all[n];
  (window as any).__T135_FULL = {};
  return { dump: out, full };
}

function saveBest(k: string, out: any): void {
  try {
    localStorage.setItem(k, JSON.stringify(out));
    return;
  } catch {
    /* fall through */
  }
  const slim = JSON.parse(JSON.stringify(out));
  slim.baseJson = null;
  try {
    localStorage.setItem(k, JSON.stringify(slim));
    return;
  } catch {
    /* fall through */
  }
  for (const c of Object.keys(slim.results)) {
    const r = slim.results[c];
    if (r.after && Array.isArray(r.after.diff))
      r.after.diff = r.after.diff.map((e: any[]) => [e[0], '', e[2] || '']);
  }
  try {
    localStorage.setItem(k, JSON.stringify(slim));
  } catch {
    /* window cache still holds it */
  }
}

export function listAllCommands(): Record<string, number> {
  const o: Record<string, number> = {};
  for (const t of TABS) o[t] = listCommands(t).length;
  return o;
}

/* ---------- diff ---------- */

function effective(
  baseJson: any,
  diff: any[][] | undefined,
  tokens: (string | number)[],
): { found: boolean; ser: string } {
  const hit = (diff || []).find(
    (e) => e[0].join('\u0001') === tokens.join('\u0001'),
  );
  if (hit)
    return {
      found: hit[2] !== 'missAfter',
      ser: hit[2] === 'missAfter' ? '(missing)' : String(hit[1]),
    };
  if (!baseJson || typeof baseJson !== 'object')
    return { found: false, ser: '(no-base)' };
  const g = getIn(baseJson, tokens);
  return {
    found: g.found,
    ser: g.found ? JSON.stringify(g.value) : '(missing)',
  };
}

function collectTokens(r: any): (string | number)[][] {
  const set = new Map<string, (string | number)[]>();
  for (const e of (r && r.after && r.after.diff) || [])
    set.set(e[0].join('\u0001'), e[0]);
  return Array.from(set.values());
}

function cmdRecord(r: any): any {
  // everything except the raw diff (compared separately); dialog `cls` is styling,
  // not command behaviour — compare dialog count + title only.
  if (!r) return null;
  const { ...rest } = r;
  if (rest.after) {
    const { diff: _diff, ...a } = rest.after;
    void _diff;
    rest.after = a;
  }
  // TASK 135 v7: the *_len counters and the undo/redo stacks are VOLATILE for the JSON
  // compare, so strip them from the compared record: they leak the command ORDER
  // (config-tree order differs slightly between the two configs) and the per-reset
  // stack handling into an otherwise clean command comparison.
  if (rest.after && rest.after.json) {
    const jj = Array.isArray(rest.after.json)
      ? rest.after.json
      : { ...rest.after.json };
    if (!Array.isArray(jj))
      for (const k of [
        'editLength',
        'undoEditLength',
        'redoEditLength',
        'undoRedoStacks',
      ])
        delete jj[k];
    rest.after.json = jj;
  }
  for (const k of ['preOverlays', 'postOverlays']) {
    if (rest[k])
      rest[k] = {
        dialogCount: rest[k].dialogCount,
        titles: (rest[k].dialogs || []).map((x: any) => x.title),
        menuCount: rest[k].menuCount,
      };
  }
  return rest;
}

function diffPaths(a: any, b: any, path: string, hits: string[]): void {
  if (hits.length >= 4) return;
  const sa = JSON.stringify(a),
    sb = JSON.stringify(b);
  if (sa === sb) return;
  if (
    a &&
    b &&
    typeof a === 'object' &&
    typeof b === 'object' &&
    !Array.isArray(a) &&
    !Array.isArray(b)
  ) {
    const keys = Array.from(new Set([...Object.keys(a), ...Object.keys(b)]));
    for (const k of keys) {
      if (hits.length >= 4) return;
      diffPaths(a[k], b[k], path + '.' + k, hits);
    }
    return;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    const n = Math.max(a.length, b.length);
    for (let i = 0; i < n && hits.length < 4; i++)
      diffPaths(a[i], b[i], path + '[' + i + ']', hits);
    return;
  }
  hits.push(
    path +
      ': official=' +
      String(sa).slice(0, 110) +
      ' ours=' +
      String(sb).slice(0, 110),
  );
}

export function compare(tab: string): any {
  const A = JSON.parse(localStorage.getItem(key('official', tab)) || 'null');
  const B = JSON.parse(localStorage.getItem(key('ours', tab)) || 'null');
  if (!A || !B)
    return {
      tab,
      error: 'missing run: ' + (!A ? 'official ' : '') + (!B ? 'ours' : ''),
    };
  if (!A.baseJson || !B.baseJson)
    return {
      tab,
      error:
        'storage was slimmed (values dropped) — re-run this tab in isolation',
    };
  const onlyOfficial = A.commands.filter(
    (c: string) => B.commands.indexOf(c) < 0,
  );
  const onlyOurs = B.commands.filter((c: string) => A.commands.indexOf(c) < 0);
  const rows: any[] = [];
  let same = 0;
  for (const c of A.commands) {
    const a = A.results[c],
      b = B.results[c];
    if (!b) {
      rows.push({ cmd: c, status: 'not-run-ours' });
      continue;
    }
    const hits: string[] = [];
    diffPaths(cmdRecord(a), cmdRecord(b), c, hits);
    // JSON effect: union of tokens changed on either side
    const toks = [...collectTokens(a), ...collectTokens(b)];
    const seen = new Set<string>();
    for (const t of toks) {
      const j = t.join('\u0001');
      if (seen.has(j)) continue;
      seen.add(j);
      const ea = effective(A.baseJson, a.after && a.after.diff, t);
      const eb = effective(B.baseJson, b.after && b.after.diff, t);
      // TASK 135 fix: compare the effective values as normalized JSON strings — the old
      // check read .found/.value off an object that never had them, so every wb-path
      // comparison silently passed (harness bug, both sides equally).
      if (ea.ser === eb.ser) continue;
      hits.push(
        c +
          ':wb.' +
          t.join('.') +
          ': official=' +
          ea.ser.slice(0, 110) +
          ' ours=' +
          eb.ser.slice(0, 110),
      );
      if (hits.length >= 6) break;
    }
    if (!hits.length) same++;
    else rows.push({ cmd: c, status: 'differs', paths: hits.slice(0, 6) });
  }
  return {
    tab,
    total: A.commands.length,
    same,
    differs: rows.length,
    onlyOfficial,
    onlyOurs,
    rows,
  };
}

export function report(): any {
  const out: any = {};
  for (const t of TABS) {
    const r = compare(t);
    out[t] = r.error
      ? r
      : {
          total: r.total,
          same: r.same,
          differs: r.differs,
          onlyOfficial: r.onlyOfficial,
          onlyOurs: r.onlyOurs,
          cmds: r.rows.map((x: any) => x.cmd),
        };
  }
  return out;
}

export function full(tab: string, cmd: string): any {
  const A = JSON.parse(localStorage.getItem(key('official', tab)) || 'null');
  const B = JSON.parse(localStorage.getItem(key('ours', tab)) || 'null');
  return { official: A && A.results[cmd], ours: B && B.results[cmd] };
}

export function baseDiff(tab: string): any {
  const A = JSON.parse(localStorage.getItem(key('official', tab)) || 'null');
  const B = JSON.parse(localStorage.getItem(key('ours', tab)) || 'null');
  if (!A || !B) return 'missing';
  const hits: string[] = [];
  if (A.baseJson && B.baseJson) diffPaths(A.baseJson, B.baseJson, 'base', hits);
  diffPaths(A.baseSnap, B.baseSnap, 'baseSnap', hits);
  return hits.slice(0, 12);
}

export function clear(tab?: string): void {
  for (const t of TABS) {
    if (tab && t !== tab) continue;
    localStorage.removeItem(key('official', t));
    localStorage.removeItem(key('ours', t));
  }
}
