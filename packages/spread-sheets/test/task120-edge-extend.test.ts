// @vitest-environment jsdom
/* TASK 120 (RC4 sweep, paired failure task112-shortcuts.spec "Ctrl+arrows jump to the data edges"):
 * with a BLOCK selection that contains the active cell, Ctrl+Shift+arrows must extend the whole
 * block to the landing cell — the trial (`?side=official&platform=win`, measured live on the Regions
 * sheet): from F5 with selection F1:F5, Ctrl+Shift+Left gives selection A1:F5 (rows kept!), active
 * stays on F5. Ours collapsed the extension to the anchor row (A5:F5 only). */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;
stubCanvas2d();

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
  const chord = (
    key: string,
    keyCode: number,
    opts: { ctrl?: boolean; shift?: boolean } = {},
  ): void => {
    view.root.dispatchEvent(
      new KeyboardEvent('keydown', {
        key,
        keyCode,
        bubbles: true,
        cancelable: true,
        ctrlKey: !!opts.ctrl,
        shiftKey: !!opts.shift,
      }),
    );
  };
  const selection = (): number[] => {
    const range = sheet.getSelections().at(-1)!;
    return [range.row, range.col, range.rowCount, range.colCount];
  };
  const active = (): number[] => [
    sheet.getActiveRowIndex(),
    sheet.getActiveColumnIndex(),
  ];
  return { sheet, chord, selection, active };
}

describe('TASK 120: Ctrl+Shift+arrow extends the whole block, not just the anchor row (trial-measured)', () => {
  it('F1:F5 + Ctrl+Shift+Left -> A1:F5 with the active cell kept on F5', () => {
    const { sheet, chord, selection, active } = host();
    const data = [
      ['Region', 'Q1', 'Q2', 'Q3', 'Q4', 'Total'],
      ['North', 120, 135, 150, 165, 570],
      ['South', 90, 105, 95, 125, 415],
      ['East', 75, 80, 90, 100, 345],
      ['West', 110, 115, 105, 130, 460],
    ];
    data.forEach((row, r) => row.forEach((v, c) => sheet.setValue(r, c, v)));
    sheet.setActiveCell(1, 1);
    chord('ArrowRight', 39, { ctrl: true }); // B2 -> F2 (data edge)
    expect(active()).toEqual([1, 5]);
    chord('ArrowDown', 40, { ctrl: true }); // F2 -> F5
    expect(active()).toEqual([4, 5]);
    chord('ArrowUp', 38, { ctrl: true, shift: true }); // extend up: F1:F5
    expect(selection()).toEqual([0, 5, 5, 1]);
    expect(active()).toEqual([4, 5]);
    chord('ArrowLeft', 37, { ctrl: true, shift: true }); // extend left: A1:F5 (trial)
    expect(selection()).toEqual([0, 0, 5, 6]);
    expect(active()).toEqual([4, 5]);
  });

  it('the single-cell jump chain keeps the TASK 110 trial measurement ([2,4,1,16])', () => {
    const { sheet, chord, selection, active } = host();
    for (let c = 0; c < 5; c++) sheet.setValue(2, c, 'd' + c);
    sheet.setActiveCell(2, 0);
    chord('ArrowRight', 39, { ctrl: true });
    chord('ArrowRight', 39, { ctrl: true }); // (2,19) sheet edge
    chord('ArrowLeft', 37, { ctrl: true, shift: true });
    expect(selection()).toEqual([2, 4, 1, 16]);
    expect(active()).toEqual([2, 19]);
  });

  it('shrink rule: A1:F5 (active F5) + Ctrl+Shift+Down collapses to the active row A5:F5 (trial-measured)', () => {
    const { sheet, chord, selection, active } = host();
    const data = [
      ['Region', 'Q1', 'Q2', 'Q3', 'Q4', 'Total'],
      ['North', 120, 135, 150, 165, 570],
      ['South', 90, 105, 95, 125, 415],
      ['East', 75, 80, 90, 100, 345],
      ['West', 110, 115, 105, 130, 460],
    ];
    data.forEach((row, r) => row.forEach((v, c) => sheet.setValue(r, c, v)));
    sheet.setActiveCell(1, 1);
    chord('ArrowRight', 39, { ctrl: true });
    chord('ArrowDown', 40, { ctrl: true });
    chord('ArrowUp', 38, { ctrl: true, shift: true });
    chord('ArrowLeft', 37, { ctrl: true, shift: true }); // A1:F5
    expect(selection()).toEqual([0, 0, 5, 6]);
    chord('ArrowDown', 40, { ctrl: true, shift: true }); // active sits on the bottom edge -> un-select from the top
    expect(selection()).toEqual([4, 0, 1, 6]);
    expect(active()).toEqual([4, 5]);
    chord('ArrowRight', 39, { ctrl: true, shift: true }); // same rule on the column axis -> F5 alone
    expect(selection()).toEqual([4, 5, 1, 1]);
    expect(active()).toEqual([4, 5]);
  });
});
