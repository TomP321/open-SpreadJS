/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 146 dev-only dialog battery: open each Designer dialog on BOTH sides
// (?side=official / ?side=ours) the way a user does (the same command path a ribbon
// click takes), snapshot its structure (title/tabs/labels/controls/footer) from the DOM
// as black-box observation, then (in a second pass) drive fill+OK/Cancel and diff the
// normalized workbook JSON. Results are saved per side in localStorage and dumped by the
// .probe/t146 driver. Same normalization approach as the t135 battery.

const D = (): any => (window as any).GC.Spread.Sheets.Designer;
const dsn = (): any => (window as any).__designerCompare.designer;

/* ---------- dialog snapshot (black-box DOM structure) ---------- */

export function snapshot(): any {
  const roots = Array.from(
    document.querySelectorAll(
      '.gc-designer-dialog, .gcv-dialog, .gc-designer-message-box, .gc-popup-gc-dialog1',
    ),
  ) as HTMLElement[];
  const visible = roots.filter((d) => {
    const r = d.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
  if (!visible.length) return null;
  const d = visible[0];
  const title =
    d
      .querySelector(
        '.gc-dialog-title, .gc-designer-dialog-title, .gcv-title-bar span',
      )
      ?.textContent?.trim() || '';
  const tabs: any[] = [];
  d.querySelectorAll(
    '.gc-designer-tabs-nav-item, [role=tab], .gc-dialog-tab',
  ).forEach((t: any) => {
    const r = t.getBoundingClientRect();
    const txt = (t.textContent || '').trim();
    if (r.width > 0 && txt)
      tabs.push({
        txt,
        selected:
          t.getAttribute('aria-selected') === 'true' ||
          /selected/.test((t.className || '').toString()) ||
          undefined,
      });
  });
  const controls: any[] = [];
  const nodes = Array.from(
    d.querySelectorAll(
      'input,select,textarea,button,[role=button],[role=checkbox],[role=combobox],[role=spinbutton],[role=radio],[role=slider]',
    ),
  ) as HTMLElement[];
  for (const e of nodes) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    if (
      e.getAttribute('role') === 'tab' ||
      e.classList.contains('gc-dialog-tab')
    )
      continue; // tabs are compared via `tabs`
    const tag = e.tagName.toLowerCase();
    const role = e.getAttribute('role') || '';
    const aria = e.getAttribute('aria-label') || '';
    const ownText = Array.from(e.childNodes).some(
      (n: any) => n.nodeType === 3 && (n.textContent || '').trim(),
    )
      ? (e.textContent || '').trim()
      : '';
    // Associate the label a native <label>/legend wraps around the control (native inputs have
    // no own text): both sides show the same visible words even if the widget differs.
    let label = '';
    const wrap = e.closest('label, legend');
    if (wrap && !ownText && !aria) label = (wrap.textContent || '').trim();
    // icon+text toolbar buttons (both sides render `<role=button><icon><span>text</span></button>`):
    const span =
      !ownText && !aria && e.getAttribute('role') === 'button'
        ? e.querySelector(':scope > span, :scope > div')
        : null;
    if (span) label = label || (span.textContent || '').trim();
    const name = aria || ownText || label;
    const kind = role || e.getAttribute('type') || tag; // role wins: <button role=radio> is a radio
    controls.push({
      tag,
      type: kind,
      txt: ownText,
      label,
      aria,
      name,
      val: ['input', 'textarea', 'select'].includes(tag)
        ? String((e as any).value ?? '').slice(0, 40)
        : undefined,
      checked:
        tag === 'input'
          ? (e as any).checked
          : (e.getAttribute('aria-checked') ?? undefined),
      disabled:
        (e as any).disabled === true ||
        e.getAttribute('aria-disabled') === 'true'
          ? true
          : undefined,
      x: Math.round(r.x),
      y: Math.round(r.y),
      w: Math.round(r.width),
      h: Math.round(r.height),
    });
  }
  const lines: string[] = [];
  (d.innerText || '').split('\n').forEach((raw: string) => {
    const t = raw.trim();
    // TASK 149: 60-char cap dropped longer Italian labels ("Mostra messaggio di immissione quando
    // la cella è selezionata" = 61). 90 matches dialogStack()/probe() so both scripts see the same lines.
    if (t && t.length < 90) lines.push(t);
  });
  const r = d.getBoundingClientRect();
  return {
    title,
    w: Math.round(r.width),
    h: Math.round(r.height),
    tabs,
    controls,
    lines: lines.slice(0, 90),
  };
}

/* ---------- open / close through the command path ---------- */

export function openDialog(name: string, args?: any): any {
  let cmd: any = null;
  try {
    cmd = D().getCommand(name);
  } catch {
    /* noop */
  }
  if (!cmd || typeof cmd.execute !== 'function') return { name, exists: false };
  let err = null;
  try {
    cmd.execute(dsn(), name, args ?? {}, undefined);
  } catch (e: any) {
    err = String(e && e.message);
  }
  return { name, exists: true, err };
}

export function closeDialog(button: 'cancel' | 'ok' | 'escape'): any {
  if (button === 'escape') {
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
    return 'escape';
  }
  const rx =
    button === 'cancel' ? /^(cancel|annulla|annuler)$/i : /^(ok|accept|ok\b)/i;
  const btns = Array.from(
    document.querySelectorAll(
      '.gc-designer-dialog button, .gcv-dialog button, .gc-designer-message-box button, .gc-dialog-footer button, .gc-popup-gc-dialog1 button, .gc-popup-gc-dialog1 [role=button], .gc-sjs-dialog-button',
    ),
  ) as HTMLElement[];
  const b =
    btns.find(
      (x) =>
        rx.test((x.textContent || '').trim()) ||
        rx.test(x.getAttribute('aria-label') || ''),
    ) ||
    (button === 'cancel'
      ? (document.querySelector(
          '.gc-designer-dialog-close-button, .gcv-title-bar-menu-icon, .gc-dialog-close, [data-cmd=close]',
        ) as HTMLElement)
      : undefined);
  if (!b) return 'no button ' + button;
  // TASK 149 (ex/fc-alignment indent-abc): a real click blurs the focused editor before the button
  // handler commits it; synthetic mousedown does not move focus — blur the active element first.
  try {
    (document.activeElement as HTMLElement | null)?.blur();
  } catch {
    /* noop */
  }
  const r = b.getBoundingClientRect();
  const init: any = {
    bubbles: true,
    cancelable: true,
    clientX: r.left + r.width / 2,
    clientY: r.top + r.height / 2,
    view: window,
  };
  b.dispatchEvent(new MouseEvent('mousedown', init));
  b.dispatchEvent(new MouseEvent('mouseup', init));
  b.dispatchEvent(new MouseEvent('click', init));
  return (
    'clicked ' + ((b.textContent || '').trim() || b.getAttribute('aria-label'))
  );
}

export function hasOpenDialog(): boolean {
  return snapshot() !== null;
}

/* ---------- workbook seed + normalized snapshot (dialog-relevant data) ---------- */

export function seed(single?: boolean): void {
  const wb = dsn().getWorkbook();
  const json: any = {
    version: '19.2.5',
    sheetCount: 4,
    namedTemplates: [],
    references: { experiences: [] },
    sheets: {
      Data: {
        name: 'Data',
        index: 0,
        data: {
          dataTable: {
            0: {
              0: { value: 'Region' },
              1: { value: 'Q1' },
              2: { value: 'Q2' },
            },
            1: { 0: { value: 'North' }, 1: { value: 120 }, 2: { value: 135 } },
            2: { 0: { value: 'South' }, 1: { value: 90 }, 2: { value: 105 } },
            3: { 0: { value: 'East' }, 1: { value: 75 }, 2: { value: 80 } },
            4: { 0: { value: 'West' }, 1: { value: 110 }, 2: { value: 115 } },
          },
        },
      },
      Dup: {
        name: 'Dup',
        index: 1,
        data: {
          dataTable: {
            0: { 0: { value: 'Name' }, 1: { value: 'City' } },
            1: { 0: { value: 'Ann' }, 1: { value: 'Rome' } },
            2: { 0: { value: 'Bob' }, 1: { value: 'Milan' } },
            3: { 0: { value: 'Ann' }, 1: { value: 'Rome' } },
            4: { 0: { value: 'Cat' }, 1: { value: 'Naples' } },
            5: { 0: { value: 'Bob' }, 1: { value: 'Milan' } },
          },
        },
      },
      Text: {
        name: 'Text',
        index: 2,
        data: {
          dataTable: {
            0: { 0: { value: 'Ann,Rome,IT' } },
            1: { 0: { value: 'Bob,Milan,UK' } },
            2: { 0: { value: 'Cat,Naples,IT' } },
          },
        },
      },
      Names: {
        name: 'Names',
        index: 3,
        data: {
          dataTable: {
            0: { 0: { value: 'first' }, 1: { value: 10 } },
            1: { 0: { value: 'second' }, 1: { value: 20 } },
          },
        },
      },
    },
  };
  wb.fromJSON(json);
  const s = wb.getActiveSheet();
  s.name('Data');
  if (single) {
    s.setActiveCell(1, 1);
    s.setSelection(1, 1, 1, 1);
    return;
  }
  s.setActiveCell(1, 1);
  s.setSelection(1, 1, 4, 2);
}

const VOLATILE_KEYS = new Set([
  'id',
  'uuid',
  'guid',
  'timestamp',
  'created',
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
  if (typeof v === 'string') {
    // TASK 146: threaded comment replies carry per-run timestamps and per-session author GUIDs.
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(v)) return 'DATE';
    if (
      /^\{?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\}?$/i.test(
        v,
      )
    )
      return 'UUID';
    return v.length > 120 ? v.slice(0, 60) + '…len' + v.length : v;
  }
  if (typeof v === 'boolean') return v;
  if (v instanceof Date) return 'DATE'; // TASK 146: timestamps (reply createdAt) differ per run by nature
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

export function wbState(): any {
  const wb = dsn().getWorkbook();
  const out: any = { json: norm(wb.toJSON()) };
  const s = wb.getActiveSheet();
  out.active = s.name();
  try {
    out.sel = (s.getSelections() || []).map((x: any) => [
      x.row,
      x.col,
      x.rowCount,
      x.colCount,
    ]);
  } catch {
    out.sel = null;
  }
  try {
    out.cell = [s.getActiveRowIndex(), s.getActiveColumnIndex()];
  } catch {
    out.cell = null;
  }
  return out;
}

/* structure-only compare view of a snapshot (drop pixel geometry) */
export function struct(snap: any): any {
  if (!snap) return null;
  return {
    title: snap.title,
    tabs: snap.tabs.map((t: any) => ({
      txt: t.txt,
      selected: t.selected || undefined,
    })),
    lines: snap.lines,
    controls: snap.controls.map((c: any) => ({
      tag: c.tag,
      type: c.type,
      txt: c.txt,
      aria: c.aria,
      name: c.name,
      val: c.val,
      checked: c.checked,
      disabled: c.disabled,
    })),
  };
}

export const SHELVES: Record<string, string[]> = {
  'cells-insert': ['insertCells', 'insertCopiedCells', 'insertCutCells'],
  'cells-delete': ['deleteCells'],
  'row-col': [
    'rowHeight',
    'columnWidth',
    'autoFitRowHeight',
    'autoFitColumnWidth',
    'defaultRowHeight',
    'defaultColumnWidth',
  ],
  'sort-filter': ['customSortEditing', 'customSortData'],
  'find-go': ['find', 'replace', 'goto', 'gotoSpecial'],
  cf: [
    'conditionFormatNewRule',
    'highlightCellsRulesGreaterThan',
    'highlightCellsRulesDuplicateValues',
    'conditionFormatManageRule',
  ],
  validation: ['dataValidation', 'dropdownDataValidation'],
  functions: ['insertFunction', 'nameManager', 'defineName'],
  'links-comments': [
    'insertHyperLink',
    'editHyperlink',
    'gc.spread.contextMenu.insertComment',
    'gc.spread.contextMenu.editComment',
    'NewThreadedComment',
  ],
  'table-chart': ['insertTable', 'insertChart'],
  protect: ['protectSheet'],
  paste: ['openPasteSpecialDialog'],
  'data-tools': ['textToColumn', 'removeDuplicates'],
  'format-cells': ['formatCells'],
  'page-setup': ['__pageSetup'],
};

/** Page Setup has no command name on either side: a user reaches it through the Page Layout
 * tab's group expander (the small corner button, `ribbon-group-indicator`). */
export async function openPageSetup(): Promise<any> {
  const click = (el: HTMLElement): void => {
    const r = el.getBoundingClientRect();
    const init: any = {
      bubbles: true,
      cancelable: true,
      clientX: r.left + r.width / 2,
      clientY: r.top + r.height / 2,
      view: window,
    };
    el.dispatchEvent(new MouseEvent('mousedown', init));
    el.dispatchEvent(new MouseEvent('mouseup', init));
    el.dispatchEvent(new MouseEvent('click', init));
  };
  const tab = Array.from(
    document.querySelectorAll('.gc-designer-ribbon-tab-nav-text'),
  ).find((e) => {
    const t = (e.textContent || '').trim();
    return (
      t === 'Page Layout' ||
      t === 'Page LayoutPage Layout' ||
      t === 'Layout di pagina' ||
      t === 'Layout di paginaLayout di pagina'
    );
  });
  if (!tab)
    return { name: '__pageSetup', exists: false, note: 'no Page Layout tab' };
  click(tab as HTMLElement);
  await new Promise((r) => setTimeout(r, 700));
  const exps = Array.from(
    document.querySelectorAll('.gc-designer-ribbon-group-indicator'),
  ) as HTMLElement[];
  const info = { tried: exps.length, opened: false };
  for (const exp of exps) {
    click(exp);
    await new Promise((r) => setTimeout(r, 1200));
    if (snapshot()) {
      info.opened = true;
      break;
    }
  }
  if (!info.opened) {
    // fall back to the backstage route: File -> Print -> Page Setup
    const fileBtn = Array.from(
      document.querySelectorAll(
        '[class*=accessbar], [class*=backstage], [class*=file]',
      ),
    ).find((e) =>
      /file/i.test(
        e.getAttribute('aria-label') ||
          e.getAttribute('title') ||
          e.textContent ||
          '',
      ),
    ) as HTMLElement;
    if (fileBtn) {
      click(fileBtn);
      await new Promise((r) => setTimeout(r, 1200));
      const print = Array.from(
        document.querySelectorAll('a, li, [role=button], div'),
      )
        .filter((e) => (e.textContent || '').trim() === 'Print')
        .pop() as HTMLElement;
      if (print) {
        click(print);
        await new Promise((r) => setTimeout(r, 1200));
      }
      const ps = Array.from(
        document.querySelectorAll('a, li, [role=button], div'),
      )
        .filter((e) => (e.textContent || '').trim() === 'Page Setup')
        .pop() as HTMLElement;
      if (ps) {
        click(ps);
        await new Promise((r) => setTimeout(r, 1800));
        info.opened = !!snapshot();
      }
    }
  }
  return { name: '__pageSetup', exists: info.opened, info };
}

/** Click a dialog tab by its visible caption (tab-strip items on both sides). */
export function clickTab(caption: string): any {
  const roots = Array.from(
    document.querySelectorAll(
      '.gc-designer-dialog, .gcv-dialog, .gc-designer-message-box, .gc-popup-gc-dialog1',
    ),
  ) as HTMLElement[];
  const d = roots.find((e) => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
  if (!d) return 'no dialog';
  const items = Array.from(
    d.querySelectorAll(
      '.gc-designer-tabs-nav-item, [role=tab], .gc-dialog-tab',
    ),
  ) as HTMLElement[];
  const el = items.find((e) => (e.textContent || '').trim() === caption);
  if (!el) return 'no tab ' + caption;
  const r = el.getBoundingClientRect();
  const init: any = {
    bubbles: true,
    cancelable: true,
    clientX: r.left + r.width / 2,
    clientY: r.top + r.height / 2,
    view: window,
  };
  el.dispatchEvent(new MouseEvent('mousedown', init));
  el.dispatchEvent(new MouseEvent('mouseup', init));
  el.dispatchEvent(new MouseEvent('click', init));
  return 'tab ' + caption;
}
