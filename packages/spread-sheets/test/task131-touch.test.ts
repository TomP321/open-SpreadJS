// @vitest-environment jsdom
/* TASK 131 — touch and pen on Windows tablets (Surface): the behaviour asserted here was
 * measured against the official trial with REAL touch input in the same harness
 * (Playwright `hasTouch: true` + CDP `Input.dispatchTouchEvent`, `.probe/t131/dbg*.mjs` on
 * apps/compare/touch-probe.html, plain sheet):
 *  - tap: nothing changes on DOWN; on UP CellClick fires first, then SelectionChanged;
 *  - one-finger drag pans 1:1 and never touches the selection; a fast fling keeps a kinetic
 *    run-out (~4 rows for a 440px fling — decay tuned in `startInertia`);
 *  - double-tap edits: EditStarting then CellDoubleClick (trial order);
 *  - pinch zooms by the finger-distance ratio, clamped 0.5..4, ViewZooming/ViewZoomed per
 *    step; two fingers at constant distance do nothing (trial: no two-finger pan);
 *  - the trial shows NO touch selection gripper after a tap, so we show none either;
 *  - pen (`pointerType: 'pen'`) behaves like the mouse: the DOWN selects immediately;
 *  - long press (~700ms) opens the touch toolstrip after TouchToolStripOpening (TASK item 2). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook, Events } = GC.Spread.Sheets;

stubCanvas2d();
const proto = Element.prototype as unknown as Record<string, unknown>;
proto.setPointerCapture ??= () => {};
proto.releasePointerCapture ??= () => {};
proto.hasPointerCapture ??= () => false;

function host(width = 600, height = 400) {
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: width },
    clientHeight: { configurable: true, value: height },
  });
  const workbook = new Workbook(element);
  const sheet = workbook.getSheet(0);
  for (let r = 0; r < 100; r++)
    for (let c = 0; c < 20; c++) sheet.setValue(r, c, `${r},${c}`);
  const view = workbook._renderer()!;
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: width },
    clientHeight: { configurable: true, value: height },
  });
  view.layout();
  view.computeSlots();
  return { workbook, sheet, view, root: view.root, overlay: view.overlay };
}

/** jsdom has no PointerEvent: build the shape our handlers read. */
function pointer(
  type: string,
  x: number,
  y: number,
  opts: {
    id?: number;
    pointerType?: string;
    timeStamp?: number;
    button?: number;
  } = {},
): Event {
  const event = new Event(type, { bubbles: true, cancelable: true }) as Event &
    Record<string, unknown>;
  Object.assign(event, {
    clientX: x,
    clientY: y,
    pointerId: opts.id ?? 1,
    button: opts.button ?? 0,
    buttons: type === 'pointerup' ? 0 : 1,
    shiftKey: false,
    ctrlKey: false,
    metaKey: false,
    pointerType: opts.pointerType ?? 'touch',
  });
  if (opts.timeStamp !== undefined)
    Object.defineProperty(event, 'timeStamp', { value: opts.timeStamp });
  return event;
}
const send = (target: EventTarget, event: Event) => target.dispatchEvent(event);
const cellCentre = (
  view: ReturnType<typeof host>['view'],
  row: number,
  col: number,
) => {
  const r = view.cellRect(row, col);
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
};
const recorder = (sheet: ReturnType<typeof host>['sheet']) => {
  const seen: string[] = [];
  for (const ev of [
    'CellClick',
    'SelectionChanged',
    'CellDoubleClick',
    'EditStarting',
    'ViewZooming',
    'ViewZoomed',
  ]) {
    sheet.bind((Events as unknown as Record<string, string>)[ev], () =>
      seen.push(ev),
    );
  }
  return seen;
};

beforeEach(() => {
  vi.useRealTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('TASK 131 touch tap', () => {
  it('keeps the press inert: selection only changes on release, CellClick before SelectionChanged', () => {
    const { sheet, view, overlay } = host();
    const seen = recorder(sheet);
    const p = cellCentre(view, 4, 2);
    send(overlay, pointer('pointerdown', p.x, p.y));
    expect(sheet.getActiveRowIndex()).toBe(0); // trial: DOWN changes nothing
    expect(seen).toEqual([]);
    send(overlay, pointer('pointerup', p.x, p.y));
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      4, 2,
    ]);
    expect(seen.slice(0, 2)).toEqual(['CellClick', 'SelectionChanged']);
  });
  it('a tap on a row header selects the whole row, a tap on the corner selects all', () => {
    const { sheet, view, overlay } = host();
    const rowPoint = cellCentre(view, 3, 0);
    send(overlay, pointer('pointerdown', view.headerWidth / 2, rowPoint.y));
    send(overlay, pointer('pointerup', view.headerWidth / 2, rowPoint.y));
    const rowSel = sheet.getSelections().at(-1)!;
    expect([rowSel.row, rowSel.col, rowSel.rowCount]).toEqual([3, -1, 1]);
    const x = view.headerWidth / 2,
      y = view.headerHeight / 2;
    send(overlay, pointer('pointerdown', x, y));
    send(overlay, pointer('pointerup', x, y));
    const all = sheet.getSelections().at(-1)!;
    expect([all.row, all.col, all.rowCount, all.colCount]).toEqual([
      -1,
      -1,
      sheet.getRowCount(),
      sheet.getColumnCount(),
    ]);
  });
  it('shows no touch selection gripper (the trial shows none)', () => {
    const { view, overlay } = host();
    const p = cellCentre(view, 4, 2);
    send(overlay, pointer('pointerdown', p.x, p.y));
    send(overlay, pointer('pointerup', p.x, p.y));
    expect(
      view.root.querySelectorAll('[class*="grip"], [class*="touch-selection"]')
        .length,
    ).toBe(0);
  });
});

describe('TASK 131 touch drag pans without touching the selection', () => {
  it('scrolls 1:1 with the finger, selection and active cell unchanged', () => {
    const { sheet, view, overlay } = host();
    const p = cellCentre(view, 10, 4);
    const before = [
      sheet.getActiveRowIndex(),
      sheet.getActiveColumnIndex(),
      view.scrollY,
    ];
    send(overlay, pointer('pointerdown', p.x, p.y));
    for (let i = 1; i <= 8; i++)
      send(overlay, pointer('pointermove', p.x, p.y - i * 10));
    send(overlay, pointer('pointerup', p.x, p.y - 80));
    expect(view.scrollY).toBeGreaterThanOrEqual(before[2] + 76); // 4px slop of the pan threshold
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      before[0],
      before[1],
    ]);
    expect(sheet.getSelections().length).toBe(1);
    expect(sheet.getSelections()[0].row).toBe(0);
  });
  it('a fast fling keeps scrolling a short kinetic distance after the finger is up', async () => {
    const { view, overlay } = host();
    const p = cellCentre(view, 12, 4);
    send(overlay, pointer('pointerdown', p.x, p.y, { timeStamp: 1000 }));
    for (let i = 1; i <= 15; i++)
      send(
        overlay,
        pointer('pointermove', p.x, p.y - i * 20, { timeStamp: 1000 + i * 8 }),
      );
    send(overlay, pointer('pointerup', p.x, p.y - 300, { timeStamp: 1121 }));
    await new Promise((resolve) => setTimeout(resolve, 150));
    const at150 = view.scrollY;
    await new Promise((resolve) => setTimeout(resolve, 300));
    const settled = view.scrollY;
    expect(settled).toBeGreaterThan(at150 + 10); // ~2.5px/ms fling keeps running for a few hundred ms
    expect(settled).toBeGreaterThan(300 - 4); // never rewinds below the finger distance
    expect(settled - (300 - 4)).toBeLessThan(380); // short run-out, not an endless glide
  });
});

describe('TASK 131 double-tap edits', () => {
  it('the second tap opens the editor: EditStarting then CellDoubleClick (trial order)', () => {
    const { sheet, view, overlay } = host();
    const seen = recorder(sheet);
    const p = cellCentre(view, 6, 3);
    send(overlay, pointer('pointerdown', p.x, p.y, { timeStamp: 5000 }));
    send(overlay, pointer('pointerup', p.x, p.y, { timeStamp: 5060 }));
    send(overlay, pointer('pointerdown', p.x, p.y, { timeStamp: 5150 }));
    send(overlay, pointer('pointerup', p.x, p.y, { timeStamp: 5200 }));
    expect(seen).toContain('EditStarting');
    expect(seen.indexOf('EditStarting')).toBeLessThan(
      seen.indexOf('CellDoubleClick'),
    );
  });
});

describe('TASK 131 pinch zoom', () => {
  const pinch = (
    view: ReturnType<typeof host>['view'],
    overlay: HTMLElement,
    d0: number,
    d1: number,
    steps: number,
  ) => {
    const cx = view.viewWidth / 2,
      cy = view.viewHeight / 2;
    send(overlay, pointer('pointerdown', cx - d0 / 2, cy, { id: 1 }));
    send(overlay, pointer('pointerdown', cx + d0 / 2, cy, { id: 2 }));
    for (let i = 1; i <= steps; i++) {
      const d = d0 + (d1 - d0) * (i / steps);
      send(overlay, pointer('pointermove', cx - d / 2, cy, { id: 1 }));
      send(overlay, pointer('pointermove', cx + d / 2, cy, { id: 2 }));
    }
    send(overlay, pointer('pointerup', cx - d1 / 2, cy, { id: 1 }));
    send(overlay, pointer('pointerup', cx + d1 / 2, cy, { id: 2 }));
  };
  it('scales the zoom with the finger-distance ratio and fires ViewZooming/ViewZoomed', () => {
    const { sheet, view, overlay } = host();
    const seen = recorder(sheet);
    pinch(view, overlay, 100, 200, 10);
    expect(Math.abs(sheet.zoom() - 2)).toBeLessThan(0.01);
    expect(seen[0]).toBe('ViewZooming');
    expect(seen).toContain('ViewZoomed');
    expect(view.scrollY).toBe(0); // pinch never pans (trial)
  });
  it('clamps to the trial range 0.5..4', () => {
    const { sheet, view, overlay } = host();
    pinch(view, overlay, 400, 40, 20);
    expect(sheet.zoom()).toBe(0.5);
    sheet.zoom(1);
    pinch(view, overlay, 40, 500, 20);
    expect(sheet.zoom()).toBe(4);
  });
  it('two fingers at constant distance do nothing (trial has no two-finger pan)', () => {
    const { sheet, view, overlay } = host();
    const cx = view.viewWidth / 2,
      cy = view.viewHeight / 2;
    send(overlay, pointer('pointerdown', cx - 50, cy, { id: 1 }));
    send(overlay, pointer('pointerdown', cx + 50, cy, { id: 2 }));
    for (let i = 1; i <= 6; i++) {
      send(overlay, pointer('pointermove', cx - 50, cy - i * 15, { id: 1 }));
      send(overlay, pointer('pointermove', cx + 50, cy - i * 15, { id: 2 }));
    }
    send(overlay, pointer('pointerup', cx - 50, cy - 90, { id: 1 }));
    send(overlay, pointer('pointerup', cx + 50, cy - 90, { id: 2 }));
    expect(view.scrollY).toBe(0);
    expect(Math.abs(sheet.zoom() - 1)).toBeLessThan(1e-9);
  });
  it('allowUserZoom: false freezes the pinch zoom like the wheel', () => {
    const { sheet, view, overlay, workbook } = host();
    workbook.options.allowUserZoom = false;
    pinch(view, overlay, 100, 200, 8);
    expect(sheet.zoom()).toBe(1);
  });
});

describe('TASK 131 pen behaves like the mouse', () => {
  it('a pen DOWN selects immediately (no deferral, no panning, no toolstrip timer)', () => {
    const { sheet, view, overlay } = host();
    const seen = recorder(sheet);
    const p = cellCentre(view, 7, 2);
    send(overlay, pointer('pointerdown', p.x, p.y, { pointerType: 'pen' }));
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      7, 2,
    ]); // like mouse, unlike touch
    send(overlay, pointer('pointerup', p.x, p.y, { pointerType: 'pen' }));
    // Trial order for a press that takes selection (`.probe/t131/designer2` pen run): CellClick first.
    expect(seen.slice(0, 2)).toEqual(['CellClick', 'SelectionChanged']);
  });
  it('a pen drag past the fill handle drags the selection like the mouse (no pan)', () => {
    const { sheet, view, overlay } = host();
    const a = cellCentre(view, 2, 2),
      b = cellCentre(view, 5, 4);
    send(overlay, pointer('pointerdown', a.x, a.y, { pointerType: 'pen' }));
    send(overlay, pointer('pointermove', b.x, b.y, { pointerType: 'pen' }));
    send(overlay, pointer('pointerup', b.x, b.y, { pointerType: 'pen' }));
    const sel = sheet.getSelections().at(-1)!;
    expect([sel.row, sel.col, sel.rowCount, sel.colCount]).toEqual([
      2, 2, 4, 3,
    ]);
  });
  it('a pen double-click (DOM dblclick, like the trial synthesises) opens the editor: EditStarting then CellDoubleClick', () => {
    const { sheet, view, overlay } = host();
    const seen = recorder(sheet);
    const p = cellCentre(view, 4, 3);
    send(overlay, pointer('dblclick', p.x, p.y, { pointerType: 'pen' }));
    expect(seen.indexOf('EditStarting')).toBeGreaterThanOrEqual(0);
    expect(seen.indexOf('EditStarting')).toBeLessThan(
      seen.indexOf('CellDoubleClick'),
    );
  });
});

describe('TASK 131 long press opens the touch toolstrip', () => {
  it('fires TouchToolStripOpening at ~700ms and leaves the selection untouched on release (trial)', () => {
    vi.useFakeTimers();
    try {
      const { workbook, sheet, view, overlay } = host();
      const opening: unknown[] = [];
      workbook.bind(
        Events.TouchToolStripOpening,
        (_e: unknown, info: unknown) => opening.push(info),
      );
      const p = cellCentre(view, 4, 2);
      send(overlay, pointer('pointerdown', p.x, p.y));
      vi.advanceTimersByTime(800);
      expect(opening.length).toBe(1);
      send(overlay, pointer('pointerup', p.x, p.y));
      // Trial (`.probe/t131/dgrid`): a long press never changes the selection, on release or after.
      expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual(
        [0, 0],
      );
    } finally {
      vi.useRealTimers();
    }
  });
});
