// TASK 131 touch/pen probe page: official trial on the left, ours on the right, same content,
// same size, so the driver can dispatch identical CDP touch gestures (offset by the host origin)
// and read back the public-API state from both sides.
import Official from '@mescius/spread-sheets';
import { GC as Sheetsmith } from '@sheetsmith/spread-sheets';
import '@mescius/spread-sheets/styles/gc.spread.sheets.excel2013white.css';
import '@sheetsmith/spread-sheets/styles/gc.spread.sheets.css';
import './style.css';

type GCType = typeof Sheetsmith;

function build(GC: GCType, host: HTMLElement) {
  const opts = location.search.includes('touch=1')
    ? { useTouchLayout: true }
    : undefined;
  const wb = new GC.Spread.Sheets.Workbook(
    host,
    opts ? { sheetCount: 1, ...opts } : { sheetCount: 1 },
  );
  const sheet = wb.getActiveSheet();
  // 60 rows x 12 cols of touchable content, wide enough to scroll in both axes.
  for (let r = 0; r < 60; r++)
    for (let c = 0; c < 12; c++) sheet.setValue(r, c, `R${r + 1}C${c + 1}`);
  sheet.setRowHeight(50, 60); // a clearly visible offscreen marker row for scroll probes
  sheet.setColumnWidth(10, 200);
  return { wb, sheet };
}

declare global {
  interface Window {
    __touchProbe?: {
      ready: boolean;
      sides: Record<string, { wb: unknown; sheet: unknown }>;
      origin(side: string): { x: number; y: number };
      state(side: string): Record<string, unknown>;
      log(side: string): unknown[];
      events(): unknown[];
      clearLog(side: string): void;
      cellRect(
        side: string,
        r: number,
        c: number,
      ): { x: number; y: number; w: number; h: number };
      overlays(side: string): unknown[];
    };
  }
}

const official = build(
  Official as unknown as GCType,
  document.getElementById('off')!,
);
const ours = build(Sheetsmith, document.getElementById('ours')!);
const sides: Record<string, ReturnType<typeof build>> = { off: official, ours };

// Record the gestures both products observed so the driver can compare event streams.
const logs: Record<string, unknown[]> = { off: [], ours: [] };
const eventsSeen: unknown[] = [];
for (const t of [
  'touchstart',
  'touchmove',
  'touchend',
  'pointerdown',
  'pointermove',
  'pointerup',
  'wheel',
  'click',
  'dblclick',
]) {
  document.addEventListener(t, (e) =>
    eventsSeen.push({
      t: e.type,
      dp: e.defaultPrevented,
      pt: (e as PointerEvent).pointerType ?? null,
      n: (e as TouchEvent).changedTouches?.length ?? null,
    }),
  );
}
for (const [name, { wb, sheet }] of Object.entries(sides)) {
  const GC = (name === 'off' ? Official : Sheetsmith) as unknown as {
    Spread: { Sheets: { Events: Record<string, string | undefined> } };
  };
  for (const ev of [
    'SelectionChanged',
    'CellClick',
    'CellDoubleClick',
    'ViewZooming',
    'ViewZoomed',
    'EditStarting',
  ]) {
    const key = GC.Spread.Sheets.Events[ev];
    if (!key) {
      logs[name].push({ ev, missing: true });
      continue;
    }
    sheet.bind(key, (_e: unknown, info: unknown) =>
      logs[name].push({ ev, info: prune(info) }),
    );
  }
  const ttKey = GC.Spread.Sheets.Events.TouchToolStripOpening;
  if (ttKey)
    wb.bind(ttKey, (_e: unknown, info: unknown) =>
      logs[name].push({ ev: 'TouchToolStripOpening', info: prune(info) }),
    );
  else logs[name].push({ ev: 'TouchToolStripOpening', missing: true });
}

function prune(value: unknown, depth = 0): unknown {
  if (value == null || typeof value !== 'object') return value;
  if (depth > 3) return '[depth]';
  if (Array.isArray(value)) return value.map((v) => prune(v, depth + 1));
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (k.startsWith('_')) continue;
    if (typeof v === 'function') continue;
    if (
      k === 'sheet' ||
      k === 'undoManager' ||
      k === 'editNode' ||
      k === 'edit'
    )
      continue;
    out[k] = prune(v, depth + 1);
  }
  return out;
}

window.__touchProbe = {
  ready: true,
  sides,
  log: (name) => logs[name] ?? [],
  /** Bubble-phase record of what input events actually reach the document (type, cancel state, pointer type). */
  events: () => eventsSeen.slice(-400),
  origin: (name) => {
    const host = document.getElementById(name === 'off' ? 'off' : 'ours')!;
    const rect = host.getBoundingClientRect();
    // The canvas starts at the host origin; hitTest coordinates are host-relative.
    return { x: Math.round(rect.left), y: Math.round(rect.top) };
  },
  state: (name) => {
    const { sheet } = sides[name];
    const sel = sheet.getSelections();
    const host = document.getElementById(name === 'off' ? 'off' : 'ours')!;
    const editor = [...host.querySelectorAll('input,textarea')].find(
      (el) => (el as HTMLElement).offsetParent != null,
    );
    return {
      active: [sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()],
      selections: sel.map((r) => [r.row, r.col, r.rowCount, r.colCount]),
      zoom: sheet.zoom(),
      topRow: sheet.getViewportTopRow(1),
      leftCol: sheet.getViewportLeftColumn(1),
      editorVisible: !!editor,
      editorTag: editor ? editor.tagName.toLowerCase() : null,
    };
  },
  /** Viewport rect of a cell (host-relative px) via the public `getCellRect`. */
  cellRect: (name: string, r: number, c: number) => {
    const rect = sides[name].sheet.getCellRect(r, c);
    return { x: rect.x, y: rect.y, w: rect.width, h: rect.height };
  },
  /** DOM elements inside the host that look like touch handles/toolbar (class + geometry only). */
  overlays: (name) => {
    const host = document.getElementById(name === 'off' ? 'off' : 'ours')!;
    const h = host.getBoundingClientRect();
    return [...host.querySelectorAll('*')]
      .filter(
        (el) =>
          el.tagName !== 'CANVAS' &&
          /grip|touch|handle|toolstrip|toolbar/i.test(
            el.className && typeof el.className === 'string'
              ? el.className
              : '',
          ),
      )
      .map((el) => {
        const r = el.getBoundingClientRect();
        return {
          cls: (el.className as string).slice(0, 90),
          x: Math.round(r.left - h.left),
          y: Math.round(r.top - h.top),
          w: Math.round(r.width),
          h: Math.round(r.height),
          vis: r.width > 0 && r.height > 0,
        };
      });
  },
  clearLog: (name) => {
    logs[name] = [];
  },
};
