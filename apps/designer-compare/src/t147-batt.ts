/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 147 dev-only battery: probe the surfaces the ribbon battery (TASK 135/144) did
// not cover — context menus, status bar, name box / formula bar and the side panels —
// on BOTH sides (?side=official / ?side=ours). The battery runs INSIDE the page and only
// provides geometry, setup, dumping and reading; the REAL mouse/keyboard input comes
// from the runner spec (task147-explore10) so both sides receive the same trusted events.
// Nothing here changes the product; the product fixes come from what the diff shows.

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const G = (): any => (window as any).GC;
const side = (): string =>
  location.search.indexOf('side=official') >= 0 ? 'official' : 'ours';
const spread = (): any => (window as any).__designerCompare.spread;

/* ---------- geometry helpers ---------- */

function mainCanvas(): { el: HTMLCanvasElement; left: number; top: number } {
  const canvases = [
    ...document.querySelectorAll('#designer-host canvas'),
  ] as HTMLCanvasElement[];
  let best = canvases[0];
  let area = 0;
  for (const c of canvases) {
    const r = c.getBoundingClientRect();
    if (r.width * r.height > area) {
      area = r.width * r.height;
      best = c;
    }
  }
  const r = best.getBoundingClientRect();
  return { el: best, left: r.left, top: r.top };
}

/** Screen position of a cell (row, col) through the public getCellRect API. */
function cellPoint(row: number, col: number): { x: number; y: number } | null {
  const s = spread();
  const sheet = s.getActiveSheet();
  const b = mainCanvas();
  try {
    const r = sheet.getCellRect(row, col);
    if (r && isFinite(r.x) && isFinite(r.y) && r.width > 0 && r.height > 0) {
      return { x: b.left + r.x + r.width / 2, y: b.top + r.y + r.height / 2 };
    }
  } catch {
    /* fall through to scan */
  }
  return scanPoint('viewport', { row, col });
}

/** Screen rectangle covering r,c .. r+rc-1,c+cc-1 (centers of the corner cells). */
function selRect(
  row: number,
  col: number,
  rowCount: number,
  colCount: number,
): { x1: number; y1: number; x2: number; y2: number } | null {
  const a = cellPoint(row, col);
  const b = cellPoint(
    row + Math.max(0, rowCount - 1),
    col + Math.max(0, colCount - 1),
  );
  if (!a || !b) return null;
  return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
}

/** hitTest-guided lookup for headers/corner/tab strip with cheap, bounded scans. */
function findPoint(
  match: string,
  opt?: { row?: number; col?: number },
): { x: number; y: number } | null {
  const s = spread();
  const sheet = s.getActiveSheet();
  const b = mainCanvas();
  const colHeaderHeight =
    (sheet.getColumnHeaderHeight && sheet.getColumnHeaderHeight()) || 20;
  const rowHeaderWidth =
    (sheet.getRowHeaderWidth && sheet.getRowHeaderWidth()) || 40;
  const { el } = mainCanvas();
  const W = el.clientWidth,
    H = el.clientHeight;
  if (match === 'corner') {
    const p = {
      x: b.left + rowHeaderWidth / 2,
      y: b.top + colHeaderHeight / 2,
    };
    const hit = s.hitTest(p.x - b.left, p.y - b.top);
    if (hit?.worksheetHitInfo?.hitTestType === 0) return p;
    return scanPoint('corner');
  }
  if (match === 'rowHeader' && opt?.row != null) {
    const x = b.left + rowHeaderWidth / 2;
    for (let y = colHeaderHeight + 4; y < H - 30; y += 3) {
      const hit = s.hitTest(x - b.left, y - b.top);
      const w = hit?.worksheetHitInfo;
      if (w && w.hitTestType === 2 && w.row === opt.row) return { x, y };
    }
    return null;
  }
  if (match === 'colHeader' && opt?.col != null) {
    const y = b.top + colHeaderHeight / 2;
    for (let x = rowHeaderWidth + 4; x < W - 8; x += 3) {
      const hit = s.hitTest(x - b.left, y - b.top);
      const w = hit?.worksheetHitInfo;
      if (w && w.hitTestType === 1 && w.col === opt.col) return { x, y };
    }
    return null;
  }
  if (match === 'tab' || match === 'tabStripEmpty') {
    for (let y = H + 28; y > H - 46; y -= 2) {
      for (let x = 4; x < W - 8; x += 8) {
        const hit = s.hitTest(x, y);
        const t = hit?.tabStripHitInfo;
        if (!t || t.navButton) continue;
        if (match === 'tab' ? !!t.sheetTab : !t.sheetTab && x > 400)
          return { x: b.left + x, y: b.top + y };
      }
    }
    return null;
  }
  return scanPoint(match, opt);
}

function scanPoint(
  match: string,
  opt?: { row?: number; col?: number },
): { x: number; y: number } | null {
  const s = spread();
  const b = mainCanvas();
  const { el } = mainCanvas();
  const W = el.clientWidth,
    H = el.clientHeight;
  for (let y = 2; y < H - 2; y += 4) {
    for (let x = 2; x < W - 2; x += 4) {
      const hit = s.hitTest(x, y);
      if (!hit) continue;
      let ok = false;
      if (match === 'tab') ok = !!hit.tabStripHitInfo?.sheetTab;
      else if (match === 'tabStripEmpty')
        ok = !!hit.tabStripHitInfo && !hit.tabStripHitInfo.sheetTab;
      else {
        const w = hit.worksheetHitInfo;
        if (!w) ok = false;
        else if (match === 'viewport')
          ok = w.hitTestType === 3 && w.row === opt?.row && w.col === opt?.col;
        else if (match === 'rowHeader')
          ok = w.hitTestType === 2 && w.row === opt?.row;
        else if (match === 'colHeader')
          ok = w.hitTestType === 1 && w.col === opt?.col;
        else if (match === 'corner') ok = w.hitTestType === 0;
      }
      if (ok) return { x: b.left + x, y: b.top + y };
    }
  }
  return null;
}

/* ---------- context setup (same script on both sides) ---------- */

function setupSheet(): void {
  const s = spread();
  const sheet = s.getActiveSheet();
  const GCX = G();
  // a table, a filter, a merged block, a plain comment, a shape, clear of each other
  if (!sheet.tables.findByName('Sales')) sheet.tables.add('Sales', 0, 0, 4, 4);
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 4; c++)
      if (sheet.getValue(r, c) == null) sheet.setValue(r, c, 'd' + r + c);
  try {
    const af = sheet.autoFilter;
    if (af) {
      const cur = typeof af.range === 'function' ? af.range() : af.getRange?.();
      if (!cur || cur.col !== 0 || cur.colCount !== 4)
        af.setRange(new GCX.Spread.Sheets.Range(0, 0, 5, 4));
    }
  } catch (e) {
    console.warn('t147 autoFilter', e);
  }
  if (!sheet.getSpan(10, 1)) sheet.addSpan(10, 1, 2, 2);
  if (!sheet.getRange(8, 0, 1, 1).comment()) {
    try {
      sheet
        .getRange(8, 0, 1, 1)
        .comment(new GCX.Spread.Sheets.Comments.Comment('note one'));
    } catch {
      /* comment addon */
    }
  }
  const shapes = sheet.shapes;
  if (shapes && !shapes.all().some((x: any) => x.name() === 'Rect1')) {
    try {
      shapes.add(
        'Rect1',
        GCX.Spread.Sheets.Shapes.AutoShapeType.rectangle,
        40,
        420,
        150,
        70,
      );
    } catch {
      /* shapes addon */
    }
  }
  s.refresh();
}

/* ---------- 1. context menus: the point to right-click per context ---------- */

const CONTEXTS: {
  name: string;
  setup?: () => void;
  point: () => { x: number; y: number } | null;
}[] = [
  {
    name: 'cell',
    setup: () => {
      const sh = spread().getActiveSheet();
      sh.setActiveCell(12, 6);
      sh.setSelection(12, 6, 1, 1);
    },
    point: () => cellPoint(12, 6),
  },
  {
    name: 'range',
    setup: () => {
      const sh = spread().getActiveSheet();
      sh.setActiveCell(12, 6);
      sh.setSelection(12, 6, 3, 3);
    },
    point: () => cellPoint(13, 7),
  },
  {
    name: 'rowHeader',
    setup: () => {
      spread().getActiveSheet().setSelection(12, -1, 1, -1);
    },
    point: () => findPoint('rowHeader', { row: 12 }),
  },
  {
    name: 'rowHeadersMulti',
    setup: () => {
      spread().getActiveSheet().setSelection(12, -1, 3, -1);
    },
    point: () => findPoint('rowHeader', { row: 13 }),
  },
  {
    name: 'colHeader',
    setup: () => {
      spread().getActiveSheet().setSelection(-1, 7, -1, 1);
    },
    point: () => findPoint('colHeader', { col: 7 }),
  },
  {
    name: 'colHeadersMulti',
    setup: () => {
      spread().getActiveSheet().setSelection(-1, 7, -1, 3);
    },
    point: () => findPoint('colHeader', { col: 8 }),
  },
  { name: 'corner', point: () => findPoint('corner') },
  {
    name: 'wholeSheetCell',
    setup: () => {
      spread().getActiveSheet().setSelection(-1, -1, -1, -1);
    },
    point: () => cellPoint(12, 6),
  },
  { name: 'sheetTab', point: () => findPoint('tab') },
  { name: 'tabStripEmpty', point: () => findPoint('tabStripEmpty') },
  {
    name: 'tableCell',
    setup: () => {
      const sh = spread().getActiveSheet();
      sh.setActiveCell(2, 2);
      sh.setSelection(2, 2, 1, 1);
    },
    point: () => cellPoint(2, 2),
  },
  {
    name: 'tableHeader',
    setup: () => {
      const sh = spread().getActiveSheet();
      sh.setActiveCell(0, 2);
      sh.setSelection(0, 2, 1, 1);
    },
    point: () => cellPoint(0, 2),
  },
  {
    name: 'mergedCell',
    setup: () => {
      const sh = spread().getActiveSheet();
      sh.setActiveCell(10, 1);
      sh.setSelection(10, 1, 2, 2);
    },
    point: () => cellPoint(10, 1),
  },
  {
    name: 'commentCell',
    setup: () => {
      const sh = spread().getActiveSheet();
      sh.setActiveCell(8, 0);
      sh.setSelection(8, 0, 1, 1);
    },
    point: () => cellPoint(8, 0),
  },
  {
    name: 'filteredHeader',
    setup: () => {
      const sh = spread().getActiveSheet();
      sh.setActiveCell(0, 3);
      sh.setSelection(0, 3, 1, 1);
    },
    point: () => cellPoint(0, 3),
  },
  {
    name: 'shape',
    point: () => {
      const sheet = spread().getActiveSheet();
      const shape =
        sheet.shapes?.all?.()?.find((x: any) => x.name() === 'Rect1') ??
        sheet.shapes?.all?.()[0];
      if (!shape) return null;
      const b = mainCanvas();
      return {
        x: b.left + shape.x() + shape.width() / 2,
        y: b.top + shape.y() + shape.height() / 2,
      };
    },
  },
];

function selInfo(): any {
  const sheet = spread().getActiveSheet();
  return {
    sheet: sheet.name(),
    sel: sheet.getSelections ? sheet.getSelections() : null,
    active: [sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()],
    shapes: sheet.shapes
      .all()
      .map((x: any) => x.name() + (x.isSelected() ? '*' : '')),
  };
}

function menuNames(): string[] {
  return CONTEXTS.map((c) => c.name);
}

function menuPoint(name: string): { x: number; y: number } | null {
  const ctx = CONTEXTS.find((c) => c.name === name);
  if (!ctx) return null;
  ctx.setup?.();
  return ctx.point();
}

/* ---------- menu dumping ---------- */

function openMenuRoot(): HTMLElement | null {
  const selectors = [
    '.gc-ui-contextmenu-container',
    '.gc-designer-context-menu',
    '[class*="contextmenu"]',
    '[class*="context-menu"]',
  ];
  for (const sel of selectors) {
    for (const el of [...document.querySelectorAll(sel)] as HTMLElement[]) {
      const r = el.getBoundingClientRect();
      if (r.width > 20 && r.height > 10) return el;
    }
  }
  return null;
}

interface DumpItem {
  text: string;
  disabled: boolean;
  checked: null | boolean | string;
  sep: boolean;
  x?: number;
  y?: number;
}

function itemText(el: HTMLElement): string {
  const t = (el.innerText || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  return t.join(' / ');
}

function menuNodes(root: HTMLElement): HTMLElement[] {
  const nodes = [
    ...root.querySelectorAll<HTMLElement>(
      '[role="menuitem"], li, [class*="menu-item"], [class*="menuitem"], [class*="paste-options"], [class*="paste-option"]',
    ),
  ];
  return nodes.filter((n) => !nodes.some((o) => o !== n && o.contains(n)));
}

function dumpItems(root: HTMLElement): DumpItem[] {
  const out: DumpItem[] = [];
  for (const n of menuNodes(root)) {
    const cls =
      (typeof n.className === 'string' ? n.className : '') +
      ' ' +
      (n.getAttribute('class') || '');
    const sep =
      /separator|split|divider/i.test(cls) ||
      (!itemText(n) && n.getBoundingClientRect().height <= 3);
    if (sep) {
      out.push({ text: '', disabled: false, checked: null, sep: true });
      continue;
    }
    const text = itemText(n);
    if (!text) continue;
    const disabled =
      /disabled/i.test(cls) || n.getAttribute('aria-disabled') === 'true';
    const checkedAttr =
      n.getAttribute('aria-checked') ?? n.getAttribute('aria-selected');
    let checked: null | boolean | string = checkedAttr;
    if (checked == null) {
      if (/is-checked|menu-check|checked-icon|icon-check|selected/i.test(cls))
        checked = true;
    }
    out.push({ text, disabled, checked, sep: false });
  }
  return out;
}

function dumpOpenMenu(): {
  items: DumpItem[];
  rect: { x: number; y: number; w: number; h: number };
} | null {
  const root = openMenuRoot();
  if (!root) return null;
  const cs = getComputedStyle(root);
  if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0')
    return null;
  const r = root.getBoundingClientRect();
  return {
    items: dumpItems(root),
    rect: {
      x: Math.round(r.x),
      y: Math.round(r.y),
      w: Math.round(r.width),
      h: Math.round(r.height),
    },
  };
}

/** Screen box of the i-th non-separator item of the open menu (for real clicks). */
function menuItemBox(i: number): { x: number; y: number } | null {
  const root = openMenuRoot();
  if (!root) return null;
  const clickable = menuNodes(root).filter(
    (n) => itemText(n) && !/separator|split|divider/i.test(String(n.className)),
  );
  const target = clickable[i];
  if (!target) return null;
  const r = target.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function menuState(): boolean {
  return !!openMenuRoot();
}

/* ---------- 2. status bar ---------- */

function statusBarText(): string {
  const cands = [
    ...document.querySelectorAll<HTMLElement>(
      '[class*="statusbar"], [class*="status-bar"], [class*="status-panel"]',
    ),
  ];
  let best = '';
  let area = 0;
  for (const el of cands) {
    const r = el.getBoundingClientRect();
    if (r.width < 200 || r.height > 60 || r.top < window.innerHeight - 120)
      continue;
    if (r.width > area) {
      area = r.width;
      best = el.innerText.replace(/\s*\n\s*/g, ' | ');
    }
  }
  return best;
}

function statusBarBox(): { x: number; y: number; w: number; h: number } | null {
  const bar = [
    ...document.querySelectorAll<HTMLElement>(
      '[class*="statusbar"], [class*="status-bar"]',
    ),
  ].find((el) => {
    const r = el.getBoundingClientRect();
    return (
      r.width > 300 &&
      r.height > 8 &&
      r.height < 60 &&
      r.top > window.innerHeight - 120
    );
  });
  if (!bar) return null;
  const r = bar.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}

function statusProbeSheet(): boolean {
  const s = spread();
  let sheet: any = null;
  const n = s.getSheetCount ? s.getSheetCount() : s.sheetCount();
  for (let i = 0; i < n; i++)
    if (s.getSheet(i).name() === 'P147') {
      sheet = s.getSheet(i);
      break;
    }
  if (!sheet) {
    s.addSheet(s.getSheetCount());
    sheet = s.getSheet(s.getSheetCount() - 1);
    try {
      sheet.name('P147');
    } catch {
      /* ignore */
    }
  }
  s.setActiveSheet(sheet.name());
  sheet.setValue(0, 0, 1);
  sheet.setValue(1, 0, 2);
  sheet.setValue(2, 0, 3);
  sheet.setValue(3, 0, 4);
  sheet.setValue(4, 0, 10);
  sheet.setValue(0, 1, 'alpha');
  sheet.setValue(1, 1, 'beta');
  sheet.setValue(0, 2, new Date(2024, 0, 2));
  sheet.setFormula(0, 3, '=1/0');
  sheet.setValue(0, 4, '');
  sheet.setValue(1, 4, true);
  sheet.setRowVisible(2, false);
  s.refresh();
  return true;
}

/* ---------- 3. name box + formula bar: locate + read ---------- */

function markInputs(): boolean {
  const nb = [...document.querySelectorAll<HTMLInputElement>('input')].find(
    (i) => {
      const r = i.getBoundingClientRect();
      return (
        r.top < 220 &&
        r.width > 40 &&
        r.width < 300 &&
        /name/i.test(
          i.className +
            ' ' +
            (i.closest('[class]')?.getAttribute('class') || ''),
        )
      );
    },
  );
  if (nb) nb.setAttribute('data-t147', 'namebox');
  const fb = [
    ...document.querySelectorAll<HTMLElement>(
      'input, textarea, [contenteditable="true"]',
    ),
  ].find((i) => {
    const r = i.getBoundingClientRect();
    const cls =
      i.className + ' ' + (i.closest('[class]')?.getAttribute('class') || '');
    return r.top < 240 && r.width > 300 && /formula/i.test(cls);
  });
  if (fb) fb.setAttribute('data-t147', 'formula');
  return !!nb && !!fb;
}

function readNameBoxState(): any {
  const s = spread();
  const sheet = s.getActiveSheet();
  const nb = document.querySelector<HTMLInputElement>('[data-t147="namebox"]');
  const fb = document.querySelector<HTMLElement>('[data-t147="formula"]');
  const active = [sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()];
  return {
    name: nb ? nb.value : null,
    formula: fb
      ? 'value' in (fb as any)
        ? (fb as any).value
        : (fb as HTMLElement).innerText
      : null,
    sel: sheet.getSelections ? sheet.getSelections() : null,
    active,
    v20: sheet.getValue(20, 0),
    v21: sheet.getValue(21, 0),
    v22: sheet.getValue(22, 0),
  };
}

/** what dialogs (message boxes) are open, as one text line */
function openDialogText(): string | null {
  const cand = [
    ...document.querySelectorAll<HTMLElement>(
      '[class*="dialog"], [role="dialog"], .gc-designer-messagebox',
    ),
  ].find((el) => {
    const r = el.getBoundingClientRect();
    return (
      r.width > 120 && r.height > 40 && (el.innerText || '').trim().length > 2
    );
  });
  return cand
    ? (cand.innerText || '').replace(/\s+/g, ' ').slice(0, 160)
    : null;
}

/* ---------- 4. side panels: finders + model setups ---------- */

function findRibbonTab(label: string): { x: number; y: number } | null {
  const tabs = [
    ...document.querySelectorAll<HTMLElement>(
      '[class*="ribbon-tab"], [role="tab"]',
    ),
  ];
  const el = tabs.find((e) => (e.innerText || '').trim() === label);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function findRibbonItem(label: string): { x: number; y: number } | null {
  const cands = [
    ...document.querySelectorAll<HTMLElement>(
      '[class*="ribbon-check-box"], [class*="ribbon-button"], [class*="ribbon-list"]',
    ),
  ];
  const want = label.trim();
  const el = cands.find((e) => {
    const r = e.getBoundingClientRect();
    if (r.width <= 5) return false;
    const title = (e.getAttribute('title') || '').trim();
    const text = (e.innerText || '').replace(/\s+/g, ' ').trim();
    return (
      title === want ||
      text === want ||
      (e.innerText || '').trim().split('\n').includes(label)
    );
  });
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/** Shallowest wide-enough docked panel on the right edge. */
function panelDump(): any {
  const panes = [...document.querySelectorAll<HTMLElement>('div')].filter(
    (el) => {
      const r = el.getBoundingClientRect();
      return (
        r.height > 120 &&
        r.width > 130 &&
        r.width < 520 &&
        r.right > window.innerWidth - 40 &&
        r.left > window.innerWidth / 2 &&
        (el.innerText || '').trim().length > 3
      );
    },
  );
  panes.sort((a, b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_CONTAINED_BY ? -1 : 1,
  );
  const pick = panes[0];
  if (!pick) return null;
  const r = pick.getBoundingClientRect();
  return {
    cls: String(pick.className).slice(0, 110),
    x: Math.round(r.x),
    w: Math.round(r.width),
    h: Math.round(r.height),
    text: (pick.innerText || '').replace(/\s+/g, ' ').slice(0, 300),
  };
}

function panelItemTexts(): string[] {
  return [
    ...document.querySelectorAll<HTMLElement>(
      '[class*="selection-pane"] [class*="item"], [class*="fieldlist"] [class*="item"], [class*="field-list"] [class*="item"], [class*="threaded"] [class*="item"], [class*="comment"] [class*="item"]',
    ),
  ]
    .filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 20 && r.height > 5;
    })
    .map((el) => (el.innerText || '').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

/** center of a visible panel control whose text/title matches (for real clicks). */
function panelButtonBox(label: string): { x: number; y: number } | null {
  const el = [
    ...document.querySelectorAll<HTMLElement>(
      'button, [role="button"], [class*="button"], [class*="title"]',
    ),
  ].find((e) => {
    const r = e.getBoundingClientRect();
    return (
      r.width > 5 &&
      r.width < 520 &&
      ((e.getAttribute('title') || '') === label ||
        (e.innerText || '').trim() === label)
    );
  });
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function panelRowBox(text: string): { x: number; y: number } | null {
  const row = [
    ...document.querySelectorAll<HTMLElement>('[class*="item"]'),
  ].find((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 40 && r.width < 520 && (el.innerText || '').includes(text);
  });
  if (!row) return null;
  const r = row.getBoundingClientRect();
  return { x: r.left + 20, y: r.top + r.height / 2 };
}

function addShapesForPane(): boolean {
  const s = spread();
  const sheet = s.getActiveSheet();
  const T = G().Spread.Sheets.Shapes.AutoShapeType;
  if (!sheet.shapes.all().some((x: any) => x.name() === 'SP1'))
    sheet.shapes.add('SP1', T.rectangle, 500, 300, 90, 50);
  if (!sheet.shapes.all().some((x: any) => x.name() === 'SP2'))
    sheet.shapes.add('SP2', T.ellipse, 620, 340, 80, 60);
  s.refresh();
  return true;
}

function addThreadedThreads(): string | null {
  const s = spread();
  const sheet = s.getActiveSheet();
  try {
    if (!sheet.threadedComments.get(1, 1))
      sheet.threadedComments.add(1, 1, { text: 'first note' });
    if (!sheet.threadedComments.get(3, 2))
      sheet.threadedComments.add(3, 2, { text: 'second note' });
    s.refresh();
    return null;
  } catch (e: any) {
    return String(e?.message ?? e).slice(0, 160);
  }
}

function shapeState(): any {
  const sheet = spread().getActiveSheet();
  const j: any = sheet.toJSON();
  let shapesJson: unknown = j.shapes;
  try {
    shapesJson = JSON.stringify(shapesJson).slice(0, 1500);
  } catch {
    shapesJson = String(shapesJson).slice(0, 200);
  }
  return {
    shapesJson,
    selected: sheet.shapes
      .all()
      .map((x: any) => x.name() + (x.isSelected() ? '*' : '')),
  };
}

function setupPivot(): any {
  const s = spread();
  const GCX = G();
  try {
    let src: any = null;
    const n0 = s.getSheetCount();
    for (let i = 0; i < n0; i++)
      if (s.getSheet(i).name() === 'SRC147') src = s.getSheet(i);
    if (!src) {
      s.addSheet();
      src = s.getSheet(s.getSheetCount() - 1);
      src.name('SRC147');
    }
    src.setArray(0, 0, [
      ['Region', 'Item', 'Qty'],
      ['North', 'A', 3],
      ['South', 'B', 5],
      ['North', 'B', 2],
      ['South', 'A', 7],
    ]);
    let pv: any = null;
    for (let i = 0; i < s.getSheetCount(); i++)
      if (s.getSheet(i).name() === 'PV147') pv = s.getSheet(i);
    if (!pv) {
      s.addSheet();
      pv = s.getSheet(s.getSheetCount() - 1);
      pv.name('PV147');
    }
    s.setActiveSheet(pv.name());
    try {
      pv.pivotTables.all().forEach((p: any) => pv.pivotTables.remove(p.name()));
    } catch {
      /* ignore */
    }
    src.tables.all().forEach((t: any) => {
      try {
        src.tables.remove(t.name());
      } catch {
        /* ignore */
      }
    });
    src.tables.add('PivotSrc', 0, 0, 5, 3, undefined, { showHeader: true });
    const P: any = GCX.Spread.Pivot ?? GCX.Spread.Sheets.PivotTable ?? {};
    pv.pivotTables.add(
      'Pivot147',
      'PivotSrc',
      1,
      1,
      P.PivotTableLayoutType.compact,
      P.PivotTableThemes.medium2,
      { showRowHeader: true, showColumnHeader: true },
    );
    const pivot = pv.pivotTables
      .all()
      .find((x: any) => x.name() === 'Pivot147');
    pv.setActiveCell(1, 1);
    pv.setSelection(1, 1, 1, 1);
    s.refresh();
    return { ok: !!pivot, sheets: s.getSheetCount() };
  } catch (e: any) {
    return { error: String(e?.message ?? e).slice(0, 200) };
  }
}

/** shallow DOM tree of the docked panel (classes + text), for structural diffs */
function panelTree(): string[] {
  const panes = [...document.querySelectorAll<HTMLElement>('div')].filter(
    (el) => {
      const r = el.getBoundingClientRect();
      return (
        r.height > 120 &&
        r.width > 130 &&
        r.width < 520 &&
        r.right > window.innerWidth - 40 &&
        r.left > window.innerWidth / 2 &&
        (el.innerText || '').trim().length > 3
      );
    },
  );
  panes.sort((a, b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_CONTAINED_BY ? -1 : 1,
  );
  const root = panes[0];
  if (!root) return [];
  const acc: string[] = [];
  const walk = (el: Element, depth: number): void => {
    if (depth > 6 || acc.length > 90) return;
    for (const c of Array.from(el.children)) {
      const r = c.getBoundingClientRect();
      if (r.width < 3 || r.height < 3) continue;
      const t = (c.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50);
      acc.push(
        '  '.repeat(depth) +
          c.tagName +
          '.' +
          String(c.className).slice(0, 44) +
          (t ? ' "' + t + '"' : ''),
      );
      walk(c, depth + 1);
    }
  };
  acc.push(
    'ROOT.' +
      String(root.className).slice(0, 44) +
      ' "' +
      (root.textContent || '').trim().slice(0, 40) +
      '"',
  );
  walk(root, 1);
  return acc;
}

/* ---------- export for the runner ---------- */

declare global {
  interface Window {
    __t147: any;
  }
}
(window as any).__t147 = {
  side,
  menuNames,
  menuPoint,
  setupSheet,
  dumpOpenMenu,
  openMenuRoot,
  menuItemBox,
  menuState,
  selInfo,
  statusBarText,
  statusBarBox,
  statusProbeSheet,
  markInputs,
  readNameBoxState,
  openDialogText,
  findRibbonTab,
  findRibbonItem,
  panelDump,
  panelItemTexts,
  panelButtonBox,
  panelRowBox,
  addShapesForPane,
  addThreadedThreads,
  shapeState,
  setupPivot,
  cellPoint,
  findPoint,
  selRect,
  delay,
  panelTree,
};
export {};
