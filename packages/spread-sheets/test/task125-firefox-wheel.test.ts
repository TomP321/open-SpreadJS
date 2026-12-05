// @vitest-environment jsdom
/* TASK 125 (Firefox on Windows): in Firefox the trial's wheel pipeline is not the Chrome one —
 * it scrolls deltaY/10 rows (columns for deltaX / Shift+wheel) whatever the zoom, accumulates the
 * sub-row fractions across notches, and steps zoom by -deltaY*0.005 on Ctrl+wheel; and in a Gecko
 * engine whose UA claims Chrome (a `?platform=win` harness page) its Chrome-only pipeline never
 * fires at all — 0 rows, no zoom. Measurements: `.probe/t125-p4.log`, `t125-p5.log`, `t125-p6.log`
 * (official side, Firefox 159, trusted wheel events). These tests fake the Firefox environment
 * exactly like the TASK 111/120 shortcut tests fake Windows vs macOS. */
import { afterEach, describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;

stubCanvas2d();

const UA_DESCRIPTOR = Object.getOwnPropertyDescriptor(
  globalThis.navigator,
  'userAgent',
);

function fakeFirefox(on: boolean): void {
  const ua = on
    ? 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:159.0) Gecko/20100101 Firefox/159.0'
    : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
  Object.defineProperty(globalThis.navigator, 'userAgent', {
    get: () => ua,
    configurable: true,
  });
  if (on)
    (window as unknown as Record<string, unknown>).mozInnerScreenX = 0; // Gecko-only fingerprint
  else delete (window as unknown as Record<string, unknown>).mozInnerScreenX;
}

afterEach(() => {
  if (UA_DESCRIPTOR?.get)
    Object.defineProperty(globalThis.navigator, 'userAgent', UA_DESCRIPTOR);
  else
    delete (globalThis.navigator as unknown as Record<string, unknown>)
      .userAgent;
  delete (window as unknown as Record<string, unknown>).mozInnerScreenX;
});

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
  return { workbook, sheet, view, root: view.root };
}

function dispatch(root: HTMLElement, init: WheelEventInit): void {
  root.dispatchEvent(
    new WheelEvent('wheel', { ...init, bubbles: true, cancelable: true }),
  );
}

describe('TASK 125 Firefox wheel pipeline', () => {
  it('scrolls 1 row per 10 px of deltaY (and deltaX), in both directions, whatever the zoom', () => {
    fakeFirefox(true);
    const { sheet, root } = host();
    dispatch(root, { deltaY: 100 });
    expect(sheet.getViewportTopRow(1)).toBe(10); // the trial: 10 rows per notch (t125-p4)
    dispatch(root, { deltaY: 53 });
    expect(sheet.getViewportTopRow(1)).toBe(15); // 5.3 rows -> 5, the fraction carries
    dispatch(root, { deltaY: 100 });
    expect(sheet.getViewportTopRow(1)).toBe(25); // .3 + 10 -> 10
    dispatch(root, { deltaY: -53 });
    expect(sheet.getViewportTopRow(1)).toBe(20); // .3 - 5.3 -> -5 exactly, like the trial's -53 -> -5
    dispatch(root, { deltaX: 100 });
    expect(sheet.getViewportLeftColumn(1)).toBe(10); // columns follow deltaX/10 (t125-p6)
    dispatch(root, { deltaY: 100, shiftKey: true });
    expect(sheet.getViewportLeftColumn(1)).toBe(19); // Shift+wheel maps deltaY onto the columns; like the
    expect(sheet.getViewportTopRow(1)).toBe(20); // trial (t125-p6) the run stops on the last column
    sheet.zoom(1.5);
    const top = sheet.getViewportTopRow(1);
    dispatch(root, { deltaY: 100 });
    expect(sheet.getViewportTopRow(1) - top).toBe(10); // item step, not a pixel step (t125-p5 z1.5/z0.5)
  });

  it('carries sub-row deltas across notches instead of dropping them', () => {
    fakeFirefox(true);
    const { sheet, root } = host();
    for (let i = 0; i < 6; i++) dispatch(root, { deltaY: 3 }); // six line-sized notches = 18 px
    expect(sheet.getViewportTopRow(1)).toBe(1); // the trial settles 1 row on six dy3 notches (t125-p5)
    for (let i = 0; i < 10; i++) dispatch(root, { deltaY: 3 }); // 30 px more, in ten events
    expect(sheet.getViewportTopRow(1)).toBe(4); // 48/10 -> 4 rows total, the fractions accumulate
  });

  it('Ctrl+wheel steps the zoom by -deltaY*0.005 (0.5 per notch), does not scroll, and clamps at 0.25', () => {
    fakeFirefox(true);
    const { sheet, root } = host();
    dispatch(root, { deltaY: 100, ctrlKey: true });
    expect(sheet.zoom()).toBeCloseTo(0.5, 10); // 1 -> 0.5 -> 0.25 in the trial (t125-p5)
    expect(sheet.getViewportTopRow(1)).toBe(0);
    dispatch(root, { deltaY: 100, ctrlKey: true });
    expect(sheet.zoom()).toBeCloseTo(0.25, 10);
    dispatch(root, { deltaY: 100, ctrlKey: true });
    expect(sheet.zoom()).toBeCloseTo(0.25, 10); // the trial stays at its documented minimum
    dispatch(root, { deltaY: -100, ctrlKey: true });
    expect(sheet.zoom()).toBeCloseTo(0.75, 10);
    dispatch(root, { deltaY: -120, ctrlKey: true });
    expect(sheet.zoom()).toBeCloseTo(1.35, 10); // dy120 = 0.6 steps, like the trial (t125-p6)
  });

  it('in a Gecko engine that claims a Chrome UA, the wheel does nothing — like the trial', () => {
    fakeFirefox(false); // Windows-Chrome UA, but see below: the engine is faked as Gecko
    Object.defineProperty(globalThis.navigator, 'userAgent', {
      get: () =>
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      configurable: true,
    });
    (window as unknown as Record<string, unknown>).mozInnerScreenX = 0; // Gecko engine
    const { sheet, root } = host();
    const event = new WheelEvent('wheel', {
      deltaY: 100,
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(event, 'getCoalescedEvents', {
      configurable: true,
      value: () => [event],
    }); // Chrome-shaped event
    root.dispatchEvent(event);
    expect(sheet.getViewportTopRow(1)).toBe(0); // the trial's Chrome pipeline never fires in Gecko (t125-p3)
    dispatch(root, { deltaY: -100, ctrlKey: true });
    expect(sheet.zoom()).toBe(1);
  });

  it('leaves the Chromium pipeline (3 rows per notch) untouched for real Chrome and jsdom UAs', () => {
    const { sheet, root } = host();
    dispatch(root, { deltaY: 100 });
    expect(sheet.getViewportTopRow(1)).toBe(3); // TASK 90 C step, no mozInnerScreenX, jsdom UA
  });
});
