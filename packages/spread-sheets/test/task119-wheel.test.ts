// @vitest-environment jsdom
/* TASK 119 (real-world performance, 50k-row Italian workbook): the trial never cancels the
 * default action of a plain wheel event, so Chrome keeps the wheel pipeline non-blocking and
 * delivers every notch — measured in `.probe/t119/wheelburst.mjs`, where a burst of 300 trusted
 * notches moved the trial's sheet 900 rows (3 per notch) and a blocking (`passive: false` +
 * `preventDefault()`) listener moved ours only 495: Chrome drops the notches the main thread has
 * not acknowledged yet. So the scroll handler is passive now, and the ONLY wheel case that still
 * cancels the event is Ctrl+wheel (it must stop the browser's own page zoom), whose blocking
 * listener is attached while a Control key is held. */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;

stubCanvas2d();

function host(width = 500, height = 320, rows = 100, cols = 30) {
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: width },
    clientHeight: { configurable: true, value: height },
  });
  const workbook = new Workbook(element);
  const sheet = workbook.getSheet(0);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) sheet.setValue(r, c, `c${r + 1}-${c + 1}`);
  const view = workbook._renderer()!;
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: width },
    clientHeight: { configurable: true, value: height },
  });
  view.layout();
  view.computeSlots();
  return { workbook, sheet, view, element, root: view.root };
}

function dispatch(root: HTMLElement, init: WheelEventInit): WheelEvent {
  const event = new WheelEvent('wheel', {
    ...init,
    bubbles: true,
    cancelable: true,
  });
  root.dispatchEvent(event);
  return event;
}

/** Chrome's merged-event shape: one dispatched event whose `getCoalescedEvents()` returns the
 *  notches it swallowed (each with its own delta and modifier state). */
function coalesced(
  root: HTMLElement,
  deltaY: number,
  notches: { deltaX?: number; deltaY?: number; shiftKey?: boolean }[],
): WheelEvent {
  const event = new WheelEvent('wheel', {
    deltaY,
    bubbles: true,
    cancelable: true,
  });
  Object.defineProperty(event, 'getCoalescedEvents', {
    configurable: true,
    value: () =>
      notches.map(
        (n) =>
          new WheelEvent('wheel', {
            deltaX: n.deltaX ?? 0,
            deltaY: n.deltaY ?? 0,
            shiftKey: n.shiftKey ?? false,
          }),
      ),
  });
  root.dispatchEvent(event);
  return event;
}

function key(type: string, keyName: string): void {
  document.dispatchEvent(
    new KeyboardEvent(type, { key: keyName, bubbles: true }),
  );
}

describe('TASK 119 wheel input pipeline', () => {
  it('lets a plain wheel event through uncancelled (non-blocking pipeline), and still scrolls 3 rows', () => {
    const { sheet, root } = host();
    const before = sheet.getViewportTopRow(1);
    expect(dispatch(root, { deltaY: 120 }).defaultPrevented).toBe(false);
    expect(sheet.getViewportTopRow(1) - before).toBe(3);
    expect(dispatch(root, { deltaY: -100 }).defaultPrevented).toBe(false);
    expect(sheet.getViewportTopRow(1)).toBe(before);
    expect(dispatch(root, { deltaX: 100 }).defaultPrevented).toBe(false);
    expect(sheet.getViewportLeftColumn(1)).toBe(3);
  });

  it('cancels Ctrl+wheel from the second notch of a gesture on, and steps the zoom by 0.15', () => {
    const { sheet, root } = host();
    // A passive listener cannot cancel the FIRST Ctrl+wheel of a gesture; it still zooms the
    // sheet (TASK 90 round 4) and it attaches the blocking listener for the notches after it.
    const first = dispatch(root, { deltaY: -100, ctrlKey: true });
    expect(first.defaultPrevented).toBe(false);
    expect(sheet.zoom()).toBeCloseTo(1.15, 10);
    const second = dispatch(root, { deltaY: -100, ctrlKey: true });
    expect(second.defaultPrevented).toBe(true);
    expect(sheet.zoom()).toBeCloseTo(1.3, 10);
    // A plain notch proves the Control key is up: the blocking listener goes away again, so the
    // next Ctrl+wheel is once more an uncancelled (passive) one.
    expect(dispatch(root, { deltaY: 100 }).defaultPrevented).toBe(false);
    expect(
      dispatch(root, { deltaY: -100, ctrlKey: true }).defaultPrevented,
    ).toBe(false);
    expect(sheet.zoom()).toBeCloseTo(1.45, 10);
  });

  it('a held Control key attaches the blocking listener from the first notch, and releases it', () => {
    const { sheet, root } = host();
    key('keydown', 'Control');
    expect(
      dispatch(root, { deltaY: -100, ctrlKey: true }).defaultPrevented,
    ).toBe(true);
    expect(sheet.zoom()).toBeCloseTo(1.15, 10);
    key('keyup', 'Control');
    expect(
      dispatch(root, { deltaY: -100, ctrlKey: true }).defaultPrevented,
    ).toBe(false);
    expect(sheet.zoom()).toBeCloseTo(1.3, 10);
  });

  it('steps 3 rows per merged notch of a coalesced Chrome event', () => {
    const { sheet, root } = host();
    const before = sheet.getViewportTopRow(1);
    expect(
      coalesced(root, 300, [{ deltaY: 100 }, { deltaY: 100 }, { deltaY: 100 }])
        .defaultPrevented,
    ).toBe(false);
    expect(sheet.getViewportTopRow(1) - before).toBe(9);
    // opposite signs cancel, and the sideways modes are read per notch
    const after = sheet.getViewportTopRow(1);
    const left = sheet.getViewportLeftColumn(1);
    coalesced(root, 0, [{ deltaY: 100 }, { deltaY: -100 }]);
    expect(sheet.getViewportTopRow(1)).toBe(after);
    coalesced(root, 0, [
      { deltaX: 50 },
      { deltaX: 53 },
      { shiftKey: true, deltaY: 40 },
    ]);
    expect(sheet.getViewportLeftColumn(1) - left).toBe(9);
    // a non-coalesced Chrome event (`[event]`) still steps 3 rows (TASK 90 C)
    const one = new WheelEvent('wheel', {
      deltaY: 1200,
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(one, 'getCoalescedEvents', {
      configurable: true,
      value: () => [one],
    });
    root.dispatchEvent(one);
    expect(sheet.getViewportTopRow(1) - before).toBe(12);
  });
});
