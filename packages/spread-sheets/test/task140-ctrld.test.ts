// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 140 regression sweep — single-cell Ctrl+D / Ctrl+R.
 * Measured on the official trial (live probe `.probe/t140/ctrld-probe.mjs`, both sides,
 * DESIGNER grid, keys pressed with real Playwright input):
 *  - Ctrl+D on a 1x1 selection copies the cell ABOVE the selection into it
 *    (`ctrl-d-A6`: A6=21 -> 'West' (A5); the dependent `=A6*2` in B6 then shows `#VALUE!`).
 *  - `ctrl-d-B6`: B6=`=A6*2` -> B5's VALUE 110 (the formula is replaced, getText '110').
 *  - Ctrl+R mirrors: (`ctrl-r-D6`) D6='z' -> C6's empty value (D6 becomes null).
 *  - At the sheet's first row/column both keys are a no-op (`ctrl-d-A1`).
 * The multi-row/multi-column fill (source = the selection's top/left band) is TASK 138's
 * `e-ctrl-d`/`e-ctrl-r` family and unchanged here.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook, Events } = GC.Spread.Sheets as any;
const proto = Element.prototype as any;
proto.setPointerCapture ??= () => {};
proto.releasePointerCapture ??= () => {};
proto.hasPointerCapture ??= () => false;

function host() {
  stubCanvas2d();
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  const workbook = new Workbook(element);
  const sheet = workbook.getSheet(0);
  sheet.setRowCount(60);
  sheet.setColumnCount(12);
  const view = (workbook as any)._renderer();
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  view.layout();
  view.computeSlots();
  return { workbook, sheet, view };
}

function key(
  h: any,
  name: string,
  modifiers: { ctrlKey?: boolean; shiftKey?: boolean } = {},
): void {
  const code = name.toUpperCase().charCodeAt(0);
  h.view.root.focus();
  for (const type of ['keydown', 'keyup']) {
    const event = new KeyboardEvent(type, {
      bubbles: true,
      cancelable: true,
      key: name,
      code: name,
      shiftKey: !!modifiers.shiftKey,
      ctrlKey: !!modifiers.ctrlKey,
    });
    Object.defineProperty(event, 'keyCode', { get: () => code });
    Object.defineProperty(event, 'which', { get: () => code });
    h.view.root.dispatchEvent(event);
  }
}

describe('TASK 140 single-cell Ctrl+D/Ctrl+R (ctrld-probe)', () => {
  it('Ctrl+D on a 1x1 selection copies the cell ABOVE (ctrl-d-A6)', () => {
    const h = host();
    h.sheet.setValue(4, 0, 'West');
    h.sheet.setValue(5, 0, 21);
    h.sheet.setActiveCell(5, 0);
    h.sheet.setSelection(5, 0, 1, 1);
    key(h, 'D', { ctrlKey: true });
    expect(h.sheet.getValue(5, 0)).toBe('West');
    expect(h.sheet.getValue(4, 0)).toBe('West');
  });

  it('Ctrl+D replaces a formula cell with the value above (ctrl-d-B6)', () => {
    const h = host();
    h.sheet.setValue(4, 1, 110);
    h.sheet.setValue(5, 0, 21);
    h.sheet.setFormula(5, 1, '=A6*2');
    h.sheet.setActiveCell(5, 1);
    h.sheet.setSelection(5, 1, 1, 1);
    key(h, 'D', { ctrlKey: true });
    expect(h.sheet.getValue(5, 1)).toBe(110);
    expect(h.sheet.getFormula(5, 1) || '').toBe('');
  });

  it('Ctrl+R on a 1x1 selection copies the cell to the LEFT, empty included (ctrl-r-D6)', () => {
    const h = host();
    h.sheet.setValue(5, 3, 'z');
    h.sheet.setActiveCell(5, 3);
    h.sheet.setSelection(5, 3, 1, 1);
    key(h, 'R', { ctrlKey: true });
    expect(h.sheet.getValue(5, 3)).toBe(null);
  });

  it('Ctrl+D in row 0 / Ctrl+R in column 0 are no-ops (ctrl-d-A1)', () => {
    const h = host();
    h.sheet.setValue(0, 0, 'Region');
    h.sheet.setValue(1, 0, 'North');
    h.sheet.setActiveCell(0, 0);
    h.sheet.setSelection(0, 0, 1, 1);
    key(h, 'D', { ctrlKey: true });
    expect(h.sheet.getValue(0, 0)).toBe('Region');
    key(h, 'R', { ctrlKey: true });
    expect(h.sheet.getValue(0, 0)).toBe('Region');
  });

  it('the 1x1 copy is event-silent like the trial and leaves the active cell (ctrl-d-A6-ev)', () => {
    const h = host();
    h.sheet.setValue(4, 2, 7);
    h.sheet.setActiveCell(5, 2);
    h.sheet.setSelection(5, 2, 1, 1);
    const fired: string[] = [];
    for (const ev of [
      Events.CellChanged,
      Events.ValueChanged,
      Events.RangeChanged,
    ])
      h.sheet.bind(ev, () => fired.push(ev as string));
    key(h, 'D', { ctrlKey: true });
    expect(h.sheet.getValue(5, 2)).toBe(7);
    expect(fired).toEqual([]);
    expect([
      h.sheet.getActiveRowIndex(),
      h.sheet.getActiveColumnIndex(),
    ]).toEqual([5, 2]);
  });
});
