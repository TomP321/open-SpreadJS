// @vitest-environment jsdom
/*
 * TASK 116 (charts as an Italian Windows user): the trial gives the Delete key to the SELECTED
 * chart — measured on `?side=official` (apps/designer-compare): insert a clustered column chart
 * over A1:F5, click the chart (the name box shows "Chart 1", `chart.isSelected()` is true), press
 * Delete → the chart is gone and A1:F5 still holds every value. The keyboard focus stays on the
 * sheet host (its hidden focus proxy is the active element), so the removal cannot rely on the
 * floating element's own keydown handler: the sheet key path must route Delete to the selected
 * floating object BEFORE the Delete shortcut (which clears the selected cells) runs.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook } = GC.Spread.Sheets;
const ChartType = GC.Spread.Sheets.Charts.ChartType as unknown as Record<
  string,
  number
>;

(globalThis as Record<string, unknown>).CanvasRenderingContext2D = class {};
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value() {
    const target: Record<string, unknown> = { canvas: {} };
    return new Proxy(target, {
      get: (t, prop) => {
        if (typeof prop === 'symbol') return undefined;
        if (prop in t) return t[prop as string];
        if (prop === 'measureText')
          return (text: unknown) => ({
            width: String(text).length * 7,
            actualBoundingBoxAscent: 8,
            actualBoundingBoxDescent: 2,
          });
        if (
          prop === 'createLinearGradient' ||
          prop === 'createRadialGradient' ||
          prop === 'createPattern'
        )
          return () => ({ addColorStop: () => undefined });
        if (prop === 'getImageData')
          return () => ({
            data: new Uint8ClampedArray(4),
            width: 1,
            height: 1,
          });
        return () => undefined;
      },
      set: (t, prop, value) => {
        t[prop as string] = value;
        return true;
      },
    });
  },
  configurable: true,
});
if (!HTMLElement.prototype.setPointerCapture) {
  HTMLElement.prototype.setPointerCapture = function () {
    /* no-op */
  };
  HTMLElement.prototype.releasePointerCapture = function () {
    /* no-op */
  };
}

function harness() {
  const host = document.createElement('div');
  Object.assign(host.style, { width: '800px', height: '600px' });
  Object.defineProperty(host, 'clientWidth', {
    value: 800,
    configurable: true,
  });
  Object.defineProperty(host, 'clientHeight', {
    value: 600,
    configurable: true,
  });
  document.body.append(host);
  const wb = new Workbook(host);
  const sheet = wb.getActiveSheet();
  sheet.setArray(0, 0, [
    ['Region', 'Q1'],
    ['North', 120],
    ['South', 90],
    ['East', 75],
  ]);
  sheet.setSelection(0, 0, 4, 2);
  const chart = sheet.charts.add(
    'Chart 1',
    ChartType.columnClustered,
    300,
    30,
    300,
    200,
    'A1:B4',
  );
  const view = sheet._view()!;
  Object.defineProperty(view.root, 'clientWidth', {
    value: 800,
    configurable: true,
  });
  Object.defineProperty(view.root, 'clientHeight', {
    value: 600,
    configurable: true,
  });
  view.paint();
  const el = view.floatingLayer!.querySelector<HTMLElement>(
    '.sheetsmith-floating-object',
  )!;
  return { wb, sheet, root: view.root, chart, el };
}

describe('TASK 116: Delete belongs to the selected chart', () => {
  it('Delete pressed on the sheet host removes the selected chart and keeps the cell values', () => {
    const { wb, sheet, root, chart, el } = harness();
    el.dispatchEvent(
      new MouseEvent('pointerdown', {
        bubbles: true,
        cancelable: true,
        button: 0,
        clientX: 400,
        clientY: 100,
      }),
    );
    expect(chart.isSelected()).toBe(true);
    root.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Delete',
        keyCode: 46,
        which: 46,
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(sheet.charts.all().length).toBe(0);
    expect(sheet.getValue(1, 1)).toBe(120);
    expect(sheet.getValue(3, 0)).toBe('East');
    wb.destroy();
  });

  it('without a selected object the same key still clears the selected cells', () => {
    const { wb, sheet, root } = harness();
    root.focus();
    root.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Delete',
        keyCode: 46,
        which: 46,
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(sheet.getValue(1, 1)).toBeNull();
    expect(sheet.charts.all().length).toBe(1);
    wb.destroy();
  });

  it('Ctrl+C / Ctrl+V are inert while a chart is selected (trial: they touch neither cells nor chart)', () => {
    const { wb, sheet, root, el } = harness();
    const key = (letter: string): void => {
      const code = letter.toUpperCase();
      const init = {
        key: code,
        code: `Key${code}`,
        keyCode: code.charCodeAt(0),
        which: code.charCodeAt(0),
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      };
      root.dispatchEvent(new KeyboardEvent('keydown', init));
      root.dispatchEvent(new KeyboardEvent('keyup', init));
    };
    // A cell copy is staged first (B2 = 120, D4 empty): the paste must NOT land anywhere once
    // the chart holds the selection.
    sheet.setSelection(1, 1, 1, 1);
    sheet.setActiveCell(1, 1);
    key('c');
    el.dispatchEvent(
      new MouseEvent('pointerdown', {
        bubbles: true,
        cancelable: true,
        button: 0,
        clientX: 400,
        clientY: 100,
      }),
    );
    sheet.setSelection(3, 3, 1, 1);
    sheet.setActiveCell(3, 3);
    key('v');
    expect(sheet.getValue(3, 3)).toBeNull();
    expect(sheet.getValue(1, 1)).toBe(120);
    expect(sheet.charts.all()[0].isSelected()).toBe(true);
    wb.destroy();
  });

  it('the object element keeps the key to itself (no double handling: cells survive)', () => {
    const { wb, sheet, el } = harness();
    el.dispatchEvent(
      new MouseEvent('pointerdown', {
        bubbles: true,
        cancelable: true,
        button: 0,
        clientX: 400,
        clientY: 100,
      }),
    );
    el.focus();
    el.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Delete',
        keyCode: 46,
        which: 46,
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(sheet.charts.all().length).toBe(0);
    expect(sheet.getValue(1, 1)).toBe(120);
    wb.destroy();
  });
});
