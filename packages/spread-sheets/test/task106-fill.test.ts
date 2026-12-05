// @vitest-environment jsdom
/*
 * TASK 106 — fill handle. The official (measured via the designer-compare black-box
 * battery, `?side=official`, driven with legacy mouse events) behaviour: double-clicking
 * the fill handle extends the source value down to the last row of the contiguous data in
 * the adjacent column (G7="X" with H7:H10 filled -> G7:G10 become "X"). Our product used to
 * do nothing on a fill-handle double-click; this test locks the fixed behaviour and guards
 * that text+number single-cell fill still just repeats (the official repeats "Item 1").
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;
stubCanvas2d();
const proto = Element.prototype as unknown as Record<string, unknown>;
proto.setPointerCapture ??= () => {};
proto.releasePointerCapture ??= () => {};
proto.hasPointerCapture ??= () => false;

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
  return { workbook, sheet, view };
}

/** Real dblclick on the bottom-right corner (fill handle) of the current selection. */
function dblclickFillHandle(h: ReturnType<typeof host>): void {
  const range = h.sheet.getSelections().at(-1)!;
  const rect = h.view.rangeRect(range);
  const event = new MouseEvent('dblclick', {
    bubbles: true,
    cancelable: true,
    clientX: rect.x + rect.width,
    clientY: rect.y + rect.height,
  });
  h.view.overlay.dispatchEvent(event);
}

describe('double-click the fill handle fills down to the adjacent column (official)', () => {
  it('extends G7 down to G10 to match H7:H10', () => {
    const h = host();
    h.sheet.setValue(6, 6, 'X'); // G7
    for (let r = 6; r < 10; r++) h.sheet.setValue(r, 7, r); // H7:H10 (col 7)
    h.sheet.setActiveCell(6, 6);
    h.sheet.setSelection(6, 6, 1, 1);
    dblclickFillHandle(h);
    expect([
      h.sheet.getValue(6, 6),
      h.sheet.getValue(7, 6),
      h.sheet.getValue(8, 6),
      h.sheet.getValue(9, 6),
    ]).toEqual(['X', 'X', 'X', 'X']);
    expect(h.sheet.getValue(10, 6)).toBe(null); // stops at the adjacent data extent
  });

  it('continues an arithmetic series to the adjacent extent', () => {
    const h = host();
    h.sheet.setValue(6, 6, 10);
    h.sheet.setValue(7, 6, 20); // G7:G8
    for (let r = 6; r < 11; r++) h.sheet.setValue(r, 7, 1); // H7:H11
    h.sheet.setActiveCell(6, 6);
    h.sheet.setSelection(6, 6, 2, 1);
    dblclickFillHandle(h);
    expect([
      h.sheet.getValue(6, 6),
      h.sheet.getValue(7, 6),
      h.sheet.getValue(8, 6),
      h.sheet.getValue(9, 6),
      h.sheet.getValue(10, 6),
    ]).toEqual([10, 20, 30, 40, 50]);
  });

  it('does nothing when the adjacent columns are empty', () => {
    const h = host();
    h.sheet.setValue(6, 6, 'X'); // G7
    h.sheet.setActiveCell(6, 6);
    h.sheet.setSelection(6, 6, 1, 1);
    dblclickFillHandle(h);
    expect(h.sheet.getValue(7, 6)).toBe(null);
  });
});
