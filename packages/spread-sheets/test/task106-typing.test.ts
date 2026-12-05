// @vitest-environment jsdom
/*
 * TASK 106 — typing & editing workflows, paired against the official designer-compare
 * battery (`?side=official`, 2026-11-23). The official (Excel-like) behaviour the battery
 * measured and that our product must match:
 *  - With a rectangular multi-cell block selected and the active cell inside it, Enter/Tab
 *    move the ACTIVE cell through the block (down/right, wrapping to the top of the next
 *    column / next row) while the block stays selected; arrow keys still collapse to one cell.
 *  - Typing over such a block replaces only the active cell and keeps the block, then Enter
 *    moves the active cell inside the block (the same rule).
 *  - macOS: Cmd+Shift+Z redoes (the Mac standard); on other platforms Ctrl+Shift+Z stays a
 *    no-op, matching the official's measured Windows build.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;

stubCanvas2d();
const proto = Element.prototype as unknown as Record<string, unknown>;
proto.setPointerCapture ??= () => {};
proto.releasePointerCapture ??= () => {};
proto.hasPointerCapture ??= () => false;

const realPlatform = Object.getOwnPropertyDescriptor(
  Navigator.prototype,
  'platform',
);
function setPlatform(value: string): void {
  Object.defineProperty(navigator, 'platform', {
    configurable: true,
    get: () => value,
  });
}
afterEach(() => {
  delete (navigator as unknown as Record<string, unknown>).platform;
  if (realPlatform)
    Object.defineProperty(Navigator.prototype, 'platform', realPlatform);
});

function host() {
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  const workbook = new Workbook(element);
  const sheet = workbook.getSheet(0);
  const view = workbook._renderer()!;
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  view.layout();
  view.computeSlots();
  return {
    workbook,
    sheet,
    view,
    ranges: () =>
      sheet.getSelections().map((r) => [r.row, r.col, r.rowCount, r.colCount]),
    active: () => [sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()],
  };
}
type View = ReturnType<typeof host>;

function key(
  h: View,
  k: string,
  opts: {
    shiftKey?: boolean;
    ctrlKey?: boolean;
    metaKey?: boolean;
    altKey?: boolean;
  } = {},
): void {
  const special: Record<string, number> = {
    Enter: 13,
    Tab: 9,
    Escape: 27,
    Backspace: 8,
    ' ': 32,
    z: 90,
    y: 89,
    ArrowLeft: 37,
    ArrowUp: 38,
    ArrowRight: 39,
    ArrowDown: 40,
  };
  const code = special[k] ?? k.toUpperCase().charCodeAt(0);
  h.view.root.focus();
  // TASK 114: the printable-character edit starts on keypress (the browser event that carries the
  // typed character, so AltGr and dead-key input work); emulate the real keydown->keypress->keyup
  // order. keypress only fires for character-producing keys, never for Enter/Tab/arrows.
  const types =
    k.length === 1 ? ['keydown', 'keypress', 'keyup'] : ['keydown', 'keyup'];
  for (const type of types) {
    const event = new KeyboardEvent(type, {
      bubbles: true,
      cancelable: true,
      key: k,
      code: k,
      shiftKey: !!opts.shiftKey,
      ctrlKey: !!opts.ctrlKey,
      metaKey: !!opts.metaKey,
      altKey: !!opts.altKey,
    });
    Object.defineProperty(event, 'keyCode', { get: () => code });
    Object.defineProperty(event, 'which', { get: () => code });
    h.view.root.dispatchEvent(event);
  }
}

describe('Enter/Tab cycle the active cell through a block selection (official)', () => {
  it('moves the active cell down inside the block, wrapping to the next column, and keeps the block', () => {
    const h = host();
    h.sheet.setSelection(15, 6, 3, 3); // rows 15-17, cols G-I
    expect(h.active()).toEqual([15, 6]);
    key(h, 'Enter');
    expect(h.active()).toEqual([16, 6]);
    expect(h.ranges()).toEqual([[15, 6, 3, 3]]); // block preserved
    key(h, 'Enter');
    expect(h.active()).toEqual([17, 6]);
    key(h, 'Enter'); // wraps past the bottom to the top of the next column
    expect(h.active()).toEqual([15, 7]);
    expect(h.ranges()).toEqual([[15, 6, 3, 3]]);
  });

  it('cycles the active cell right with Tab inside the block and keeps the block', () => {
    const h = host();
    h.sheet.setSelection(15, 6, 3, 3);
    key(h, 'Tab');
    expect(h.active()).toEqual([15, 7]);
    expect(h.ranges()).toEqual([[15, 6, 3, 3]]);
    key(h, 'Tab', { shiftKey: true }); // Shift+Tab back left
    expect(h.active()).toEqual([15, 6]);
    expect(h.ranges()).toEqual([[15, 6, 3, 3]]);
  });

  it('still collapses the block for a plain arrow (only Enter/Tab cycle)', () => {
    const h = host();
    h.sheet.setSelection(15, 6, 3, 3);
    key(h, 'ArrowDown');
    expect(h.active()).toEqual([16, 6]);
    expect(h.ranges()).toEqual([[16, 6, 1, 1]]);
  });

  it('moves a single-cell active down normally (no block to cycle)', () => {
    const h = host();
    h.sheet.setActiveCell(9, 6);
    h.sheet.setSelection(9, 6, 1, 1);
    key(h, 'Enter');
    expect(h.active()).toEqual([10, 6]);
    expect(h.ranges()).toEqual([[10, 6, 1, 1]]);
  });

  it('typing over a block replaces only the active cell, keeps the block, and Enter moves inside it', () => {
    const h = host();
    for (let r = 12; r < 15; r++)
      for (let c = 6; c < 9; c++) h.sheet.setValue(r, c, null);
    h.sheet.setSelection(12, 6, 3, 3); // G13:I15
    key(h, 'x'); // type over the selection -> edits the active cell (G13)
    expect(h.sheet.isEditing()).toBe(true);
    key(h, 'Enter');
    expect(h.sheet.isEditing()).toBe(false);
    expect(h.sheet.getValue(12, 6)).toBe('x');
    expect([h.sheet.getValue(12, 7), h.sheet.getValue(13, 6)]).toEqual([
      null,
      null,
    ]); // only active replaced
    expect(h.ranges()).toEqual([[12, 6, 3, 3]]); // block preserved (official)
    expect(h.active()).toEqual([13, 6]); // active moved inside the block
  });
});

describe('Cmd+Shift+Z redo on macOS only (official Mac standard)', () => {
  it('Cmd+Shift+Z redoes when the platform is Mac', () => {
    setPlatform('MacIntel');
    const h = host();
    h.sheet.setActiveCell(9, 6);
    key(h, '1'); // type a value (undoable editCell)
    key(h, 'Enter');
    expect(h.sheet.getValue(9, 6)).toBe(1);
    key(h, 'z', { metaKey: true }); // Cmd+Z undo
    expect(h.sheet.getValue(9, 6)).toBe(null);
    key(h, 'z', { metaKey: true, shiftKey: true }); // Cmd+Shift+Z redo
    expect(h.sheet.getValue(9, 6)).toBe(1);
  });

  it('keeps Ctrl+Shift+Z a no-op off the Mac platform (matches the official Windows build)', () => {
    setPlatform('Linux x86_64');
    const h = host();
    h.sheet.setActiveCell(9, 6);
    key(h, '1');
    key(h, 'Enter');
    expect(h.sheet.getValue(9, 6)).toBe(1);
    key(h, 'z', { ctrlKey: true }); // Ctrl+Z undo
    expect(h.sheet.getValue(9, 6)).toBe(null);
    key(h, 'z', { ctrlKey: true, shiftKey: true }); // Ctrl+Shift+Z: official does nothing here
    expect(h.sheet.getValue(9, 6)).toBe(null);
    key(h, 'y', { ctrlKey: true }); // Ctrl+Y redoes
    expect(h.sheet.getValue(9, 6)).toBe(1);
  });
});
