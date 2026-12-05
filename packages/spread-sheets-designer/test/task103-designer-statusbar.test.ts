// @vitest-environment jsdom
/*
 * TASK 103 — designer status-bar statistics formatting and Count semantics.
 * The data side is the OFFICIAL core (black-box reference); every expectation is the
 * official designer bar's answer measured on the designer-compare `?side=official`
 * battery (2026-11-23): numbers carry 10 significant digits (`153.33333333333334`
 * -> `153.3333333`, `0.1+0.2` -> `0.3`, `1e21` -> `3e+21`), Count counts every cell
 * that holds a value (empty strings and booleans included), Average divides by the
 * numerical count only, and the whole stats group hides when Count < 2.
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext } from '../lib/store.ts';
import { StatusBar, statusNumber } from '../lib/status-bar.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

function makeDesigner(workbook: GC.Spread.Sheets.Workbook) {
  let version = 0;
  const listeners = new Set<() => void>();
  return {
    getWorkbook: () => workbook,
    subscribe: (cb: () => void) => {
      listeners.add(cb);
      return (): void => {
        listeners.delete(cb);
      };
    },
    getVersion: () => version,
    invalidate: () => {
      version++;
      for (const cb of listeners) cb();
    },
    resources: {},
  };
}

describe('statusNumber (official status-bar number format)', () => {
  it('rounds to 10 significant digits and cleans float noise', () => {
    expect(statusNumber(460 / 3)).toBe('153.3333333');
    expect(statusNumber(0.1 + 0.2)).toBe('0.3');
    expect(statusNumber(1234567890123 + 1)).toBe('1234567890000');
    expect(statusNumber(1234567890124 / 2)).toBe('617283945100');
    expect(statusNumber(1e21)).toBe('1e+21');
    expect(statusNumber(1e300 + 1e300)).toBe('2e+300');
    expect(statusNumber(3e-10)).toBe('3e-10');
    expect(statusNumber(2e20)).toBe('200000000000000000000');
    expect(statusNumber(0)).toBe('0');
  });
});

describe('designer status bar (official designer battery answers)', () => {
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof makeDesigner>;
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;

  const stats = (): string[] =>
    [...host.querySelectorAll('.gc-statusbar-stats span')].map((el) =>
      (el.textContent || '').trim(),
    );

  const show = (
    values: unknown[],
    selection: [number, number, number, number],
  ): void => {
    const sheet = workbook.getActiveSheet();
    sheet.clear(
      8,
      8,
      1,
      8,
      GC.Spread.Sheets.SheetArea.viewport,
      GC.Spread.Sheets.StorageType.data,
    );
    values.forEach((value, col) => {
      if (value !== null) sheet.setValue(8, 8 + col, value as never);
    });
    act(() => {
      sheet.setSelection(
        selection[0],
        selection[1],
        selection[2],
        selection[3],
      );
      designer.invalidate();
    });
  };

  beforeEach(() => {
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(1);
    designer = makeDesigner(workbook);
    host = document.createElement('div');
    root = createRoot(host);
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as never },
          React.createElement(StatusBar),
        ),
      ),
    );
  });

  afterEach(() => {
    act(() => root.unmount());
    workbook.destroy?.();
  });

  it('B5:F5 preview row -> Sum: 920, Count: 5, Average: 184', () => {
    const sheet = workbook.getActiveSheet();
    sheet.setArray(4, 1, [[110, 115, 105, 130, 460]]);
    act(() => {
      sheet.setSelection(4, 1, 1, 5);
      designer.invalidate();
    });
    expect(stats()).toEqual(['Sum: 920', 'Count: 5', 'Average: 184']);
  });

  it('100/150/210 -> Average: 153.3333333 (not the raw double 153.33333333333334)', () => {
    show([100, 150, 210], [8, 8, 1, 3]);
    expect(stats()).toEqual(['Sum: 460', 'Count: 3', 'Average: 153.3333333']);
  });

  it('0.1/0.2 -> Sum: 0.3, Average: 0.15 (float noise never reaches the bar)', () => {
    show([0.1, 0.2], [8, 8, 1, 2]);
    expect(stats()).toEqual(['Sum: 0.3', 'Count: 2', 'Average: 0.15']);
  });

  it('13-digit sums round to 10 significant digits: 1234567890123/1 -> 1234567890000', () => {
    show([1234567890123, 1], [8, 8, 1, 2]);
    expect(stats()).toEqual([
      'Sum: 1234567890000',
      'Count: 2',
      'Average: 617283945100',
    ]);
  });

  it('1e21/2e21 -> Sum: 3e+21, Average: 1.5e+21; 1e-10/2e-10 -> 3e-10 / 1.5e-10', () => {
    show([1e21, 2e21], [8, 8, 1, 2]);
    expect(stats()).toEqual(['Sum: 3e+21', 'Count: 2', 'Average: 1.5e+21']);
    show([1e-10, 2e-10], [8, 8, 1, 2]);
    expect(stats()).toEqual(['Sum: 3e-10', 'Count: 2', 'Average: 1.5e-10']);
  });

  it('Count counts empty strings and booleans; Average divides by the numerical count only', () => {
    show(['hello', 0, 5, '', 7], [8, 8, 1, 5]);
    expect(stats()).toEqual(['Sum: 12', 'Count: 5', 'Average: 4']);
    show([true, false, 1], [8, 8, 1, 3]);
    expect(stats()).toEqual(['Sum: 1', 'Count: 3', 'Average: 1']);
  });

  it('hides the stats group when fewer than 2 cells are counted (single cell, single value in a wide selection)', () => {
    show([42, null, null, null, null], [8, 8, 1, 5]);
    expect(stats()).toEqual([]);
    show([42], [8, 8, 1, 1]);
    expect(stats()).toEqual([]);
    show([42, 43], [8, 8, 1, 2]);
    expect(stats()).toEqual(['Sum: 85', 'Count: 2', 'Average: 42.5']);
  });

  it('counts a whole-column selection with the official encoding, headers included', () => {
    const sheet = workbook.getActiveSheet();
    sheet.setArray(0, 8, [['H1'], [10], [20], [30]]);
    act(() => {
      sheet.setSelection(-1, 8, 200, 1);
      designer.invalidate();
    });
    expect(stats()).toEqual(['Sum: 60', 'Count: 4', 'Average: 20']);
  });
});
