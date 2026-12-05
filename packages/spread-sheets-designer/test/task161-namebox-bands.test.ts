// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 161 — name box references measured on the 19.2.5 trial (apps/designer-compare, both sides,
 * `?platform=win`, real typing into the box + Enter, probe `.probe/t161/nb3.mjs`, 20-column / 200-row sheet):
 *  - `A:A` -> selection [-1,0,-1,1] active A1; `C:E` -> [-1,2,-1,3] active C1; `3:3` -> [2,-1,1,-1] active A3;
 *    `1:2` -> [0,-1,2,-1] active A1 (whole-column / whole-row bands);
 *  - a single cell beyond the sheet clamps to its last row/column: `Z99` -> T99, `AA1` -> T1, `A201` -> A200,
 *    `XFD1048576` -> T200 (ours used to select cells that do not exist); a range keeps its extent
 *    (`B2:Z300` -> [1,1,299,25], `A1:A300` -> [0,0,300,1]) and only its start is clamped;
 *  - after a plain reference the box shows the ACTIVE CELL address (`b2:c4` and `$B$2` both leave `B2`).
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext } from '../lib/store.ts';
import { FormulaBar } from '../lib/app.tsx';
import { commitDesignerReference } from '../lib/designer-state.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

function makeDesigner(workbook: GC.Spread.Sheets.Workbook) {
  let version = 0;
  const listeners = new Set<() => void>();
  const d: any = {
    gc: GC,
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
    commitFormula: () => undefined,
    showMessageBox: () => undefined,
    setNameBoxSelection: () => undefined,
    getNameBoxSelection: () => null,
    _formulaInsertion: null,
  };
  d.commitReference = (text: string) => commitDesignerReference(d, text);
  return d;
}

const sel = (sheet: GC.Spread.Sheets.Worksheet) =>
  sheet.getSelections().map((r) => [r.row, r.col, r.rowCount, r.colCount]);

describe('TASK 161 name box references', () => {
  let workbook: GC.Spread.Sheets.Workbook;
  let d: any;
  beforeEach(() => {
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(1);
    const s = workbook.getActiveSheet();
    s.setRowCount(200);
    s.setColumnCount(20);
    d = makeDesigner(workbook);
  });
  afterEach(() => workbook.destroy?.());

  it('selects whole columns and rows like the trial', () => {
    const s = workbook.getActiveSheet();
    expect(d.commitReference('A:A')).toBe(true);
    expect(sel(s)).toEqual([[-1, 0, -1, 1]]);
    expect([s.getActiveRowIndex(), s.getActiveColumnIndex()]).toEqual([0, 0]);
    expect(d.commitReference('C:E')).toBe(true);
    expect(sel(s)).toEqual([[-1, 2, -1, 3]]);
    expect([s.getActiveRowIndex(), s.getActiveColumnIndex()]).toEqual([0, 2]);
    expect(d.commitReference('3:3')).toBe(true);
    expect(sel(s)).toEqual([[2, -1, 1, -1]]);
    expect([s.getActiveRowIndex(), s.getActiveColumnIndex()]).toEqual([2, 0]);
    expect(d.commitReference('1:2')).toBe(true);
    expect(sel(s)).toEqual([[0, -1, 2, -1]]);
    expect(d.commitReference('$C:$C')).toBe(true);
    expect(sel(s)).toEqual([[-1, 2, -1, 1]]);
    expect(d.commitReference('AA:AB')).toBe(true); // trial on 20 columns: start clamped, extent kept
    expect(sel(s)).toEqual([[-1, 19, -1, 2]]);
  });

  it('clamps references beyond the sheet to its last row/column', () => {
    const s = workbook.getActiveSheet();
    for (const [text, expected] of [
      ['Z99', [98, 19, 1, 1]],
      ['AA1', [0, 19, 1, 1]],
      ['A201', [199, 0, 1, 1]],
      ['XFD1048576', [199, 19, 1, 1]],
      ['T200', [199, 19, 1, 1]],
      ['B2:Z300', [1, 1, 299, 25]],
      ['A1:A300', [0, 0, 300, 1]],
    ] as const) {
      expect(d.commitReference(text), text).toBe(true);
      expect(sel(s), text).toEqual([[...expected]]);
    }
  });

  it('shows the active cell address in the box after a plain reference (trial: b2:c4 -> B2, $B$2 -> B2, C:E -> C1)', () => {
    const host = document.createElement('div');
    const root = createRoot(host);
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: d },
          React.createElement(FormulaBar),
        ),
      ),
    );
    const box = host.querySelector<HTMLInputElement>('.gc-name-box-selector')!;
    const type = (text: string) => {
      act(() => {
        const setter = Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'value',
        )!.set!;
        setter.call(box, text);
        box.dispatchEvent(new Event('input', { bubbles: true }));
      });
      act(() => {
        box.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Enter',
            bubbles: true,
            cancelable: true,
          }),
        );
      });
    };
    type('b2:c4');
    expect(box.value).toBe('B2');
    type('$D$5');
    expect(box.value).toBe('D5');
    type('C:E');
    expect(box.value).toBe('C1');
    act(() => root.unmount());
  });
});
