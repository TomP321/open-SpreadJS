// @vitest-environment jsdom
/* TASK 156 item 7 (`.probe/t157/find8.mjs`, both sides, real mouse dbl-clicks): double-clicking a
 * row-header bottom border auto-fits the row BELOW the boundary when the pointer sits exactly on the
 * boundary pixel of a THIN (4 px) row — the trial resizes that row (4 -> 21), not the wide row above
 * whose ±4.5 grab zone reaches 4.5 px into it. Our old first-match scan picked the wide row above
 * (it iterates top-down and both zones contained the pixel); the fix selects the CLOSEST boundary.
 * Columns behave the same way on the vertical boundary (`dx 0` -> 89 px on both sides). */
import { describe, expect, it, vi } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;
stubCanvas2d();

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

function host(): {
  workbook: InstanceType<typeof Workbook>;
  view: NonNullable<ReturnType<InstanceType<typeof Workbook>['_renderer']>>;
} {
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
  view.tabs.getBoundingClientRect = () =>
    ({
      x: 0,
      y: 372,
      left: 0,
      top: 372,
      right: 600,
      bottom: 400,
      width: 600,
      height: 28,
    }) as DOMRect;
  const proto = Element.prototype as unknown as Record<string, unknown>;
  proto.setPointerCapture ??= () => {};
  proto.releasePointerCapture ??= () => {};
  proto.hasPointerCapture ??= () => false;
  view.layout();
  view.computeSlots();
  return { workbook, view };
}

describe('TASK 156 boundary dbl-click picks the closest boundary (thin rows/columns)', () => {
  it('dbl-click exactly on a 4px row bottom auto-fits THAT row, not the wide row above', () => {
    const { view } = host();
    const sheet = view.sheet!;
    sheet.setValue(1, 1, 'row one long text');
    sheet.setRowHeight(1, 4);
    view.layout();
    view.computeSlots();
    const thin = view.rows.find((slot) => slot.index === 1)!;
    const wide = view.rows.find((slot) => slot.index === 0)!;
    const boundary = thin.position + thin.size; // the exact bottom pixel row of row 1
    // sanity: the wide row 0's grab zone also reaches this pixel (4.5 px above its bottom centre)
    expect(
      Math.abs(boundary - wide.position - wide.size + 0.5),
    ).toBeLessThanOrEqual(4.5);
    const spy = vi.spyOn(sheet, 'autoFitRow');
    const x = view.headerWidth / 2;
    view.overlay.dispatchEvent(pointer('dblclick', x, boundary));
    expect(spy).toHaveBeenCalledWith(1); // trial: the thin row below the boundary
    spy.mockRestore();
  });

  it('hover at the same boundary shows row-resize and keeps the wide row untouched on dbl-click', () => {
    const { view } = host();
    const sheet = view.sheet!;
    sheet.setRowHeight(1, 4);
    view.layout();
    view.computeSlots();
    const thin = view.rows.find((slot) => slot.index === 1)!;
    const boundary = thin.position + thin.size;
    const before0 = sheet.getRowHeight(0)!;
    view.overlay.dispatchEvent(
      pointer('pointermove', view.headerWidth / 2, boundary),
    );
    expect(view.overlay.style.cursor).toBe('row-resize');
    const spy = vi
      .spyOn(sheet, 'autoFitRow')
      .mockImplementation(() => undefined);
    view.overlay.dispatchEvent(
      pointer('dblclick', view.headerWidth / 2, boundary),
    );
    expect(spy).toHaveBeenCalledWith(1);
    expect(sheet.getRowHeight(0)).toBe(before0);
    spy.mockRestore();
  });

  it('dbl-click exactly on a thin column right border auto-fits THAT column', () => {
    const { view } = host();
    const sheet = view.sheet!;
    sheet.setValue(1, 1, 'WIDE-HEADER');
    sheet.setColumnWidth(1, 8);
    view.layout();
    view.computeSlots();
    const thin = view.cols.find((slot) => slot.index === 1)!;
    const boundary = thin.position + thin.size;
    const spy = vi.spyOn(sheet, 'autoFitColumn');
    view.overlay.dispatchEvent(
      pointer('dblclick', boundary, view.headerHeight / 2),
    );
    expect(spy).toHaveBeenCalledWith(1); // trial: w 8 -> 89 on both sides at dx 0
    spy.mockRestore();
  });
});
