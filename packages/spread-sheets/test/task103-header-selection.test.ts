// @vitest-environment jsdom
/*
 * TASK 103 — row/column header and status selection behaviors, one unit test per
 * case in the user-reported list. Every expectation is the official answer from the
 * designer-compare black-box battery (`?side=official`, 2026-11-23):
 * interaction whole-axis selections encode [row,-1,span,sheetCols] / [-1,col,sheetRows,span] /
 * [-1,-1,sheetRows,sheetCols]; Ctrl+click toggles whole ranges; Shift extends from the active
 * anchor and survives Ctrl multi-selections; Shift+drag measures anchor->pointer; whole-axis
 * selections extend only along their own axis with Shift+Arrow (cross axis and whole-sheet are
 * no-ops, a plain arrow collapses to one cell); Shift+Space/Ctrl+Space whole the row/column axis
 * and combine to the whole sheet when the other axis is already whole.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;

stubCanvas2d();
// jsdom has no pointer capture: the handlers call it on pointerdown.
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
  const view = workbook._renderer()!;
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: width },
    clientHeight: { configurable: true, value: height },
  });
  view.layout();
  view.computeSlots();
  const rowHeaderW =
    sheet.getColumnWidth(0, GC.Spread.Sheets.SheetArea.rowHeader) ?? 0;
  const colHeaderH =
    sheet.getRowHeight(0, GC.Spread.Sheets.SheetArea.colHeader) ?? 0;
  const colW = () => sheet.getColumnWidth(0) ?? 0;
  const rowH = (row: number) => sheet.getRowHeight(row) ?? 0;
  return {
    sheet,
    view,
    workbook,
    rowHeaderX: rowHeaderW / 2,
    headerY: colHeaderH / 2,
    rowY: (row: number) => colHeaderH + row * rowH(row) + rowH(row) / 2, // uniform default heights
    colX: (col: number) => rowHeaderW + col * colW() + colW() / 2,
    rowHeaderPoint: (row: number) => ({
      x: rowHeaderW / 2,
      y: colHeaderH + row * rowH(row) + rowH(row) / 2,
    }),
    colHeaderPoint: (col: number) => ({
      x: rowHeaderW + col * colW() + colW() / 2,
      y: colHeaderH / 2,
    }),
    cornerPoint: () => ({ x: rowHeaderW / 2, y: colHeaderH / 2 }),
    cellPoint: (row: number, col: number) => ({
      x: rowHeaderW + col * colW() + colW() / 2,
      y: colHeaderH + row * rowH(row) + rowH(row) / 2,
    }),
    ranges: () =>
      sheet.getSelections().map((r) => [r.row, r.col, r.rowCount, r.colCount]),
    active: () => [sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()],
  };
}

type View = ReturnType<typeof host>;

/** jsdom has no PointerEvent: build the shape our handlers read. */
function press(
  h: View,
  p: { x: number; y: number },
  shiftKey = false,
  ctrlKey = false,
): void {
  for (const type of ['pointerdown', 'pointerup']) {
    const event = new Event(type, {
      bubbles: true,
      cancelable: true,
    }) as Event & Record<string, unknown>;
    Object.assign(event, {
      clientX: p.x,
      clientY: p.y,
      pointerId: 1,
      button: 0,
      buttons: type === 'pointerdown' ? 1 : 0,
      shiftKey,
      ctrlKey,
      metaKey: false,
      pointerType: 'mouse',
    });
    h.view.overlay.dispatchEvent(event);
  }
}

function drag(
  h: View,
  from: { x: number; y: number },
  to: { x: number; y: number },
  shiftKey = false,
): void {
  const fire = (type: string, p: { x: number; y: number }, buttons: number) => {
    const event = new Event(type, {
      bubbles: true,
      cancelable: true,
    }) as Event & Record<string, unknown>;
    Object.assign(event, {
      clientX: p.x,
      clientY: p.y,
      pointerId: 1,
      button: 0,
      buttons,
      shiftKey,
      ctrlKey: false,
      metaKey: false,
      pointerType: 'mouse',
    });
    h.view.overlay.dispatchEvent(event);
  };
  fire('pointerdown', from, 1);
  fire('pointermove', to, 1);
  fire('pointerup', to, 0);
}

/** Real KeyboardEvent shape: our keydown handler reads keyCode (jsdom default 0 -> define it). */
function key(h: View, k: string, shiftKey = false, ctrlKey = false): void {
  const code =
    k === ' '
      ? 32
      : k === 'ArrowDown'
        ? 40
        : k === 'ArrowRight'
          ? 39
          : k === 'ArrowUp'
            ? 38
            : k === 'ArrowLeft'
              ? 37
              : k.charCodeAt(0);
  h.view.root.focus();
  for (const type of ['keydown', 'keyup']) {
    const event = new KeyboardEvent(type, {
      bubbles: true,
      cancelable: true,
      key: k,
      code: k === ' ' ? 'Space' : k,
      shiftKey,
      ctrlKey,
      metaKey: false,
      altKey: false,
    });
    Object.defineProperty(event, 'keyCode', { get: () => code });
    Object.defineProperty(event, 'which', { get: () => code });
    h.view.root.dispatchEvent(event);
  }
}

describe('Ctrl+click on row/column headers (official battery)', () => {
  it('adds whole-row ranges and toggles a clicked range back off', () => {
    const h = host();
    press(h, h.rowHeaderPoint(1));
    press(h, h.rowHeaderPoint(4), false, true);
    expect(h.ranges()).toEqual([
      [1, -1, 1, 20],
      [4, -1, 1, 20],
    ]);
    expect(h.active()).toEqual([4, 0]);
    press(h, h.rowHeaderPoint(1), false, true);
    expect(h.ranges()).toEqual([[4, -1, 1, 20]]);
    expect(h.active()).toEqual([4, 0]); // official keeps the surviving anchor active
  });
  it('mixes whole-row and whole-column ranges as independent selections', () => {
    const h = host();
    press(h, h.rowHeaderPoint(1));
    press(h, h.colHeaderPoint(2), false, true);
    expect(h.ranges()).toEqual([
      [1, -1, 1, 20],
      [-1, 2, 200, 1],
    ]);
    expect(h.active()).toEqual([0, 2]);
  });
  it('Ctrl+Space after several whole-row selections wholes only the last range', () => {
    const h = host();
    press(h, h.rowHeaderPoint(1));
    press(h, h.rowHeaderPoint(4), false, true);
    key(h, ' ', false, true);
    expect(h.ranges()).toEqual([
      [1, -1, 1, 20],
      [-1, -1, 200, 20],
    ]);
    expect(h.active()).toEqual([4, 0]);
  });
});

describe('Shift+click between cells and headers (official battery)', () => {
  it('from a cell anchor to a row header selects whole rows, active stays on the cell', () => {
    const h = host();
    press(h, h.cellPoint(0, 3));
    press(h, h.rowHeaderPoint(5), true);
    expect(h.ranges()).toEqual([[0, -1, 6, 20]]);
    expect(h.active()).toEqual([0, 3]);
    press(h, h.cellPoint(5, 3));
    press(h, h.rowHeaderPoint(1), true);
    expect(h.ranges()).toEqual([[1, -1, 5, 20]]);
    expect(h.active()).toEqual([5, 3]);
  });
  it('from a cell anchor to a column header selects whole columns, active stays on the cell', () => {
    const h = host(1000, 600);
    press(h, h.cellPoint(2, 2));
    press(h, h.colHeaderPoint(7), true);
    expect(h.ranges()).toEqual([[-1, 2, 200, 6]]);
    expect(h.active()).toEqual([2, 2]);
  });
  it('from a whole-row anchor to a cell becomes a plain rectangle from the anchor active cell', () => {
    const h = host();
    press(h, h.rowHeaderPoint(5));
    press(h, h.cellPoint(0, 3), true);
    expect(h.ranges()).toEqual([[0, 0, 6, 4]]);
    expect(h.active()).toEqual([5, 0]);
  });
  it('from a whole-row anchor to a column header extends whole columns from the anchor column', () => {
    const h = host(1000, 600);
    press(h, h.rowHeaderPoint(1));
    press(h, h.colHeaderPoint(5), true);
    expect(h.ranges()).toEqual([[-1, 0, 200, 6]]);
    expect(h.active()).toEqual([1, 0]);
  });
  it('after Ctrl multi-selections a Shift+click cell replaces only the last range', () => {
    const h = host();
    press(h, h.rowHeaderPoint(1));
    press(h, h.rowHeaderPoint(4), false, true);
    press(h, h.cellPoint(0, 3), true);
    expect(h.ranges()).toEqual([
      [1, -1, 1, 20],
      [0, 0, 5, 4],
    ]);
    expect(h.active()).toEqual([4, 0]);
  });
});

describe('dragging headers (official battery)', () => {
  it('plain header-to-header drag selects the whole rows/columns it covers', () => {
    const h = host();
    drag(h, h.rowHeaderPoint(1), h.rowHeaderPoint(4));
    expect(h.ranges()).toEqual([[1, -1, 4, 20]]);
    expect(h.active()).toEqual([1, 0]);
    drag(h, h.colHeaderPoint(0), h.colHeaderPoint(3));
    expect(h.ranges()).toEqual([[-1, 0, 200, 4]]);
  });
  it('a cell-anchored drag into the row headers clamps the column edge to 0', () => {
    const h = host();
    drag(h, h.cellPoint(1, 1), h.rowHeaderPoint(4));
    expect(h.ranges()).toEqual([[1, 0, 4, 2]]);
    expect(h.active()).toEqual([1, 1]);
  });
  it('a row-header drag pulled into the viewport keeps whole-row semantics', () => {
    const h = host();
    drag(h, h.rowHeaderPoint(0), h.cellPoint(4, 3));
    expect(h.ranges()).toEqual([[0, -1, 5, 20]]);
    expect(h.active()).toEqual([0, 0]);
  });
  it('a corner press-drag stays select-all', () => {
    const h = host();
    drag(h, h.cornerPoint(), h.cellPoint(3, 3));
    expect(h.ranges()).toEqual([[-1, -1, 200, 20]]);
  });
  it('Shift+drag measures anchor -> pointer, not press point -> pointer', () => {
    const h = host();
    press(h, h.rowHeaderPoint(1)); // anchor row 1
    drag(h, h.rowHeaderPoint(4), h.rowHeaderPoint(7), true);
    expect(h.ranges()).toEqual([[1, -1, 7, 20]]); // official rows 1..7, active on the anchor
    expect(h.active()).toEqual([1, 0]);
    press(h, h.cellPoint(2, 3)); // anchor D3
    drag(h, h.colHeaderPoint(0), h.colHeaderPoint(4), true);
    expect(h.ranges()).toEqual([[-1, 3, 200, 2]]); // official whole columns 3..4 (anchor -> last)
    expect(h.active()).toEqual([2, 3]);
  });
});

describe('Shift+Arrow after header selections (official battery)', () => {
  it('extends a whole-row selection along its rows, active stays on the anchor', () => {
    const h = host();
    press(h, h.rowHeaderPoint(1));
    key(h, 'ArrowDown', true);
    expect(h.ranges()).toEqual([[1, -1, 2, 20]]);
    key(h, 'ArrowDown', true);
    expect(h.ranges()).toEqual([[1, -1, 3, 20]]);
    key(h, 'ArrowUp', true);
    expect(h.ranges()).toEqual([[1, -1, 2, 20]]);
    key(h, 'ArrowUp', true);
    expect(h.ranges()).toEqual([[1, -1, 1, 20]]);
    key(h, 'ArrowUp', true); // shrinks past the anchor: official flips the range (rows 0..1)
    expect(h.ranges()).toEqual([[0, -1, 2, 20]]);
    expect(h.active()).toEqual([1, 0]);
  });
  it('cross-axis Shift+Arrow on a whole-row selection is a no-op (official)', () => {
    const h = host();
    press(h, h.rowHeaderPoint(1));
    key(h, 'ArrowRight', true);
    key(h, 'ArrowLeft', true);
    expect(h.ranges()).toEqual([[1, -1, 1, 20]]);
    expect(h.active()).toEqual([1, 0]);
  });
  it('extends a whole-column selection along its columns; cross axis is a no-op', () => {
    const h = host();
    press(h, h.colHeaderPoint(2));
    key(h, 'ArrowRight', true);
    expect(h.ranges()).toEqual([[-1, 2, 200, 2]]);
    key(h, 'ArrowLeft', true);
    expect(h.ranges()).toEqual([[-1, 2, 200, 1]]);
    key(h, 'ArrowDown', true);
    expect(h.ranges()).toEqual([[-1, 2, 200, 1]]); // official colC_shiftDown no-op
    expect(h.active()).toEqual([0, 2]);
  });
  it('Shift+Arrow on a select-all selection is a no-op; a plain arrow collapses to one cell', () => {
    const h = host();
    press(h, h.cornerPoint());
    key(h, 'ArrowDown', true);
    expect(h.ranges()).toEqual([[-1, -1, 200, 20]]);
    expect(h.active()).toEqual([0, 0]);
    key(h, 'ArrowDown');
    expect(h.ranges()).toEqual([[1, 0, 1, 1]]);
    expect(h.active()).toEqual([1, 0]);
  });
  it('a plain arrow from a whole-row selection collapses to the next single cell', () => {
    const h = host();
    press(h, h.rowHeaderPoint(1));
    key(h, 'ArrowDown', true);
    key(h, 'ArrowDown');
    expect(h.ranges()).toEqual([[2, 0, 1, 1]]);
    expect(h.active()).toEqual([2, 0]);
  });
});

describe('Shift+Space and Ctrl+Space (official battery)', () => {
  it('Shift+Space selects the active row (whole encoding), Ctrl+Space the active column', () => {
    const h = host();
    press(h, h.cellPoint(2, 3));
    key(h, ' ', true);
    expect(h.ranges()).toEqual([[2, -1, 1, 20]]);
    expect(h.active()).toEqual([2, 3]); // active cell keeps its column
    press(h, h.cellPoint(2, 3));
    key(h, ' ', false, true);
    expect(h.ranges()).toEqual([[-1, 3, 200, 1]]);
    expect(h.active()).toEqual([2, 3]);
  });
  it('whole + opposite Space becomes select-all (official chains)', () => {
    const h = host();
    press(h, h.rowHeaderPoint(2)); // whole row 3
    key(h, ' ', false, true); // Ctrl+Space on a whole row -> whole sheet
    expect(h.ranges()).toEqual([[-1, -1, 200, 20]]);
    press(h, h.colHeaderPoint(2)); // whole column C
    key(h, ' ', true); // Shift+Space on a whole column -> whole sheet
    expect(h.ranges()).toEqual([[-1, -1, 200, 20]]);
  });
  it('the same Space chord on an already whole selection does not collapse it', () => {
    const h = host();
    press(h, h.rowHeaderPoint(2));
    key(h, ' ', true); // Shift+Space: row axis already whole -> unchanged
    expect(h.ranges()).toEqual([[2, -1, 1, 20]]);
    press(h, h.colHeaderPoint(2));
    key(h, ' ', false, true); // Ctrl+Space on a whole column -> unchanged
    expect(h.ranges()).toEqual([[-1, 2, 200, 1]]);
  });
});

describe('corner click and API encoding (official battery)', () => {
  it('the top-left corner click selects the whole sheet with active cell A1', () => {
    const h = host();
    press(h, h.cornerPoint());
    expect(h.ranges()).toEqual([[-1, -1, 200, 20]]);
    expect(h.active()).toEqual([0, 0]);
  });
  it('Shift+click after the corner click extends from the A1 anchor', () => {
    const h = host(1000, 600);
    press(h, h.cornerPoint());
    press(h, h.rowHeaderPoint(4), true);
    expect(h.ranges()).toEqual([[0, -1, 5, 20]]);
    press(h, h.colHeaderPoint(5), true);
    expect(h.ranges()).toEqual([[-1, 0, 200, 6]]); // official: replacing the row range with whole columns 0..5
    expect(h.active()).toEqual([0, 0]);
  });
  it('API-created -1 selections keep the -1 extent (official passthrough)', () => {
    const h = host();
    h.sheet.setSelection(3, -1, 1, -1);
    expect(h.ranges()).toEqual([[3, -1, 1, -1]]);
    h.sheet.setSelection(-1, 4, -1, 1);
    expect(h.ranges()).toEqual([[-1, 4, -1, 1]]);
    h.sheet.setSelection(-1, -1, -1, -1);
    expect(h.ranges()).toEqual([[-1, -1, -1, -1]]);
  });
});
