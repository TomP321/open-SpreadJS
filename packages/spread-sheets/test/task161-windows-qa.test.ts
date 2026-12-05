// @vitest-environment jsdom
/*
 * TASK 161 — Windows-first QA (apps/designer-compare, `?platform=win`, DPR 1 / 1.25 / 1.5, real
 * mouse and key input on both sides; probes `.probe/t161/*.mjs`). Each test encodes a measured
 * trial behaviour:
 *  - fractional pointer positions (Windows display scaling hands the page non-integer CSS px):
 *    the trial hit-tests on the integer pixel — a column ending at x=274 shows `col-resize`
 *    from 269 up to (not including) 279, i.e. 278.875 still resizes;
 *  - the selection's `move` band is two strips (±3 px of the left/right border over the
 *    selection's own height, ±3 px of the top/bottom border over its own width); the four outer
 *    corner quadrants (incl. the one past the fill handle) are the plain arrow;
 *  - Ctrl+A on an EMPTY cell grows its region from the cell itself through touching filled cells
 *    (8-neighbourhood) and otherwise goes to the whole sheet;
 *  - the whole-sheet selection stays selected on Tab/Enter while the active cell walks it.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import type { Worksheet } from '../lib/worksheet.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;
stubCanvas2d();

const realPlatform = Object.getOwnPropertyDescriptor(
  Navigator.prototype,
  'platform',
);
afterEach(() => {
  delete (navigator as unknown as Record<string, unknown>).platform;
  if (realPlatform)
    Object.defineProperty(Navigator.prototype, 'platform', realPlatform);
});

function pointer(type: string, x: number, y: number, buttons = 0): Event {
  const event = new Event(type, {
    bubbles: true,
    cancelable: true,
  }) as Event & {
    clientX: number;
    clientY: number;
    pointerId: number;
    button: number;
    buttons: number;
    pointerType: string;
  };
  event.clientX = x;
  event.clientY = y;
  event.pointerId = 1;
  event.button = 0;
  event.buttons = buttons;
  event.pointerType = 'mouse';
  return event;
}

function host() {
  Object.defineProperty(navigator, 'platform', {
    configurable: true,
    get: () => 'Win32',
  });
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  const workbook = new Workbook(element);
  const view = workbook._renderer()!;
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  view.overlay.getBoundingClientRect = () =>
    ({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 600,
      bottom: 400,
      width: 600,
      height: 400,
    }) as DOMRect;
  const proto = Element.prototype as unknown as Record<string, unknown>;
  proto.setPointerCapture ??= () => {};
  proto.releasePointerCapture ??= () => {};
  proto.hasPointerCapture ??= () => false;
  view.layout();
  view.computeSlots();
  return { workbook, view, sheet: workbook.getSheet(0) as Worksheet };
}

describe('TASK 161: pointer hit-testing on fractional CSS pixels', () => {
  it('the column-resize zone ends before colEnd+5 for fractional x (floor semantics) and starts at colEnd-5', () => {
    const { view } = host();
    const col = view.cols.find((c) => c.index === 2)!;
    const end = col.position + col.size; // trial: boundary at x=274 -> col-resize for 269 <= x < 279
    const y = view.headerHeight / 2;
    const at = (x: number) => {
      view.overlay.dispatchEvent(pointer('pointermove', x, y));
      return view.overlay.style.cursor;
    };
    expect(at(end - 5)).toBe('col-resize');
    expect(at(end - 5.25)).toBe('default');
    expect(at(end + 4)).toBe('col-resize');
    expect(at(end + 4.875)).toBe('col-resize'); // trial (DPR 1.25/1.5): still the resize cursor
    expect(at(end + 5)).toBe('default');
  });

  it('the row-resize zone follows the same floor rule', () => {
    const { view } = host();
    const row = view.rows.find((r) => r.index === 3)!;
    const end = row.position + row.size;
    const x = view.headerWidth / 2;
    const at = (y: number) => {
      view.overlay.dispatchEvent(pointer('pointermove', x, y));
      return view.overlay.style.cursor;
    };
    expect(at(end - 5)).toBe('row-resize');
    expect(at(end + 4.9)).toBe('row-resize');
    expect(at(end + 5)).toBe('default');
  });

  it('the fill-handle box still spans -3..+1 px and the move strips stop at the selection extent (outer corners are the arrow)', () => {
    const { view, sheet } = host();
    sheet.setSelection(3, 2, 2, 2);
    sheet.setActiveCell(3, 2);
    sheet.setSelection(3, 2, 2, 2);
    const rect = view.rangeRect(sheet.getSelections().at(-1)!);
    const right = rect.x + rect.width,
      bottom = rect.y + rect.height;
    const at = (x: number, y: number) => {
      view.overlay.dispatchEvent(pointer('pointermove', x, y));
      return view.overlay.style.cursor;
    };
    expect(at(right + 1.9, bottom + 1.9)).toBe('crosshair'); // floor -> +1
    expect(at(right + 2, bottom + 2)).toBe('default');
    // bottom-right quadrant beyond the handle box: right strip below the selection and bottom strip beyond its width
    expect(at(right + 2, bottom)).toBe('default');
    expect(at(right, bottom + 2)).toBe('default');
    expect(at(right + 2, bottom - 1)).toBe('move');
    expect(at(right - 1, bottom + 2)).toBe('move');
    // the other three outer corners
    expect(at(rect.x - 2, rect.y - 2)).toBe('default');
    expect(at(right + 2, rect.y - 2)).toBe('default');
    expect(at(rect.x - 2, bottom + 2)).toBe('default');
    // the strips themselves, up to 3.9 px (floor) beyond the border
    expect(at(right + 3.9, rect.y + 5)).toBe('move');
    expect(at(right + 4, rect.y + 5)).toBe('default');
    expect(at(rect.x + 5, rect.y - 3)).toBe('move');
    expect(at(rect.x + 5, rect.y - 3.1)).toBe('default'); // floor -4
    expect(at(rect.x - 3, rect.y + 5)).toBe('move');
  });
});

const sel = (sheet: Worksheet) =>
  sheet.getSelections().map((r) => [r.row, r.col, r.rowCount, r.colCount]);
const ctrlA = (root: HTMLElement) =>
  root.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'a',
      code: 'KeyA',
      keyCode: 65,
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    }),
  );
const key = (
  root: HTMLElement,
  k: string,
  keyCode: number,
  extra: KeyboardEventInit = {},
) =>
  root.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      keyCode,
      bubbles: true,
      cancelable: true,
      ...extra,
    }),
  );

describe('TASK 161: Ctrl+A from an empty cell (trial: region grown from the cell itself)', () => {
  const data = (sheet: Worksheet) => {
    sheet.setValue(10, 2, 'x');
    sheet.setValue(11, 2, 'y');
    sheet.setValue(10, 3, 'z');
  };
  it('a cell touching the data (also diagonally) selects the block plus itself, then the whole sheet', () => {
    const { sheet, view } = host();
    data(sheet);
    sheet.setActiveCell(10, 4);
    sheet.setSelection(10, 4, 1, 1);
    ctrlA(view.root);
    expect(sel(sheet)).toEqual([[10, 2, 2, 3]]);
    ctrlA(view.root);
    expect(sel(sheet)).toEqual([[-1, -1, 200, 20]]);
    sheet.setActiveCell(9, 1);
    sheet.setSelection(9, 1, 1, 1);
    ctrlA(view.root);
    expect(sel(sheet)).toEqual([[9, 1, 3, 3]]); // diagonal neighbour of C11 (trial 9,1,3,3)
    sheet.setActiveCell(12, 3);
    sheet.setSelection(12, 3, 1, 1);
    ctrlA(view.root);
    expect(sel(sheet)).toEqual([[10, 2, 3, 2]]); // trial 10,2,3,2
  });
  it('an empty cell one empty cell away, or only in the same row/column as data, goes straight to the whole sheet', () => {
    const { sheet, view } = host();
    data(sheet);
    for (const [r, c] of [
      [10, 5],
      [10, 8],
      [14, 2],
      [8, 2],
      [8, 3],
    ]) {
      sheet.setActiveCell(r, c);
      sheet.setSelection(r, c, 1, 1);
      ctrlA(view.root);
      expect(sel(sheet), `${r},${c}`).toEqual([[-1, -1, 200, 20]]);
      ctrlA(view.root);
      expect(sel(sheet), `${r},${c} toggle back`).toEqual([[r, c, 1, 1]]);
    }
  });
});

describe('TASK 161: Tab/Enter inside the whole-sheet selection', () => {
  it('keeps [-1,-1,200,20] selected while the active cell walks it (wrapping at the edges)', () => {
    const { sheet, view } = host();
    sheet.setActiveCell(5, 19);
    sheet.setSelection(5, 19, 1, 1);
    ctrlA(view.root);
    key(view.root, 'Tab', 9);
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      6, 0,
    ]);
    expect(sel(sheet)).toEqual([[-1, -1, 200, 20]]);
    key(view.root, 'Enter', 13);
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      7, 0,
    ]);
    key(view.root, 'Tab', 9, { shiftKey: true });
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      6, 19,
    ]);
    expect(sel(sheet)).toEqual([[-1, -1, 200, 20]]);
  });
  it('wraps from the last cell to A1 (trial 199,19 Tab -> 0,0 and 199,3 Enter -> 0,4)', () => {
    const { sheet, view } = host();
    sheet.setActiveCell(199, 19);
    sheet.setSelection(199, 19, 1, 1);
    ctrlA(view.root);
    key(view.root, 'Tab', 9);
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      0, 0,
    ]);
    sheet.setActiveCell(199, 3);
    sheet.setSelection(199, 3, 1, 1);
    ctrlA(view.root);
    key(view.root, 'Enter', 13);
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      0, 4,
    ]);
  });
});

describe('TASK 161: sheet-tab strip navigation (trial, `.probe/t161/tabs3.mjs` + `tabs4.mjs`)', () => {
  function strip(sheetCount: number) {
    document.body.innerHTML = '<div id="sheet"></div>';
    const element = document.getElementById('sheet')!;
    Object.defineProperties(element, {
      clientWidth: { configurable: true, value: 1258 },
      clientHeight: { configurable: true, value: 720 },
    });
    const workbook = new Workbook(element);
    while (workbook.getSheetCount() < sheetCount)
      workbook.addSheet(workbook.getSheetCount());
    const view = workbook._renderer()!;
    Object.defineProperties(view.root, {
      clientWidth: { configurable: true, value: 1258 },
      clientHeight: { configurable: true, value: 720 },
    });
    view.layout();
    view.computeSlots();
    const rects: {
      fill: string;
      x: number;
      y: number;
      w: number;
      h: number;
    }[] = [];
    const ctx = view.tabContext as unknown as {
      fillRect: (...a: number[]) => void;
      fillStyle: string;
    };
    ctx.fillRect = (x: number, y: number, w: number, h: number) => {
      rects.push({ fill: String(ctx.fillStyle), x, y, w, h });
    };
    view.paint();
    const W = Number.parseFloat(view.tabs.style.width);
    view.tabs.getBoundingClientRect = () =>
      ({
        x: 0,
        y: 692,
        left: 0,
        top: 692,
        right: W,
        bottom: 720,
        width: W,
        height: 28,
      }) as DOMRect;
    const click = (x: number) => {
      view.tabs.dispatchEvent(pointer('pointerdown', x, 706, 1));
      view.tabs.dispatchEvent(pointer('pointerup', x, 706));
    };
    return {
      workbook,
      view,
      W,
      rects,
      click,
      repaint: () => {
        rects.length = 0;
        view.layout();
        view.paint();
      },
    };
  }
  it('while every tab fits, the next arrow is inert (the trial greys it) and no overflow dots are painted', () => {
    const t = strip(4);
    expect(t.view.tabStripOverflow).toBe(false);
    t.click(58);
    expect(t.workbook.startSheetIndex()).toBe(0);
    expect(
      t.rects.filter(
        (r) => r.w === 2 && r.h === 2 && r.x < t.W - 60 && r.fill !== '#217346',
      ),
    ).toEqual([]);
  });
  it('with cut-off tabs the arrow walks on until the remaining tabs fit, then stops (trial: 10 sheets stop at start 4)', () => {
    const t = strip(24);
    expect(t.view.tabStripOverflow).toBe(true);
    let last = -1;
    for (let i = 0; i < 40; i++) {
      t.click(58);
      t.repaint();
      if (t.workbook.startSheetIndex() === last) break;
      last = t.workbook.startSheetIndex();
    }
    expect(last).toBeGreaterThan(0);
    expect(last).toBeLessThan(23); // never walks until a single tab is left
    expect(t.view.tabStripOverflow).toBe(false); // every remaining tab fits when it stops
  });
  it('a cut-off strip ends in three 2x2 dots 4 px apart (#0a6332), not a chevron', () => {
    const t = strip(24);
    const dots = t.rects.filter(
      (r) => r.w === 2 && r.h === 2 && r.y === 14 && r.x < t.W - 60,
    ); // (the splitter grip's dots sit at W-15)
    expect(dots.length).toBe(3);
    expect(dots.map((d) => d.x - dots[0].x)).toEqual([0, 4, 8]);
    expect(dots[0].fill.toLowerCase()).toMatch(/#0a6332|rgb\(10, ?99, ?50\)/);
    expect(dots[0].x).toBe(t.W - 76);
  });
});

describe('TASK 161: header highlight follows a selection change made in the same frame as a cell write', () => {
  it('setSelection after setValue forces a full repaint (the incremental dirty-row paint skips the headers)', () => {
    const { sheet, view } = host();
    view.paint();
    expect(view.fullDirty).toBe(false);
    sheet.setValue(7, 1, 'text'); // marks only row 7 dirty
    expect(view.dirtyCells.length).toBeGreaterThan(0);
    expect(view.fullDirty).toBe(false);
    sheet.setSelection(2, 1, 3, 2);
    expect(view.fullDirty).toBe(true); // trial: row/column header highlight tracks the new selection
  });
  it('the same holds for setActiveCell', () => {
    const { sheet, view } = host();
    view.paint();
    sheet.setValue(7, 1, 'text');
    sheet.setActiveCell(4, 4);
    expect(view.fullDirty).toBe(true);
  });
});
