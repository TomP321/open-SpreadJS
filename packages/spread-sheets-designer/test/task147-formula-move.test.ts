// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 147 — formula-bar commit keys (`formula.afterEnter`, `formula.afterTab`, probe t147 `fbTab`):
 * Enter commits and moves the active cell DOWN, Tab commits and moves it RIGHT, the ✓ button does
 * not move, and a multi-cell selection keeps the block (measured on `?side=official` `platform=win`).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { Designer } from '../lib/main.ts';
import { commitFormula } from '../lib/designer-undo.ts';
import { stubCanvas2d } from './canvas-stub.js';

function mountDesigner(): any {
  stubCanvas2d();
  (globalThis as any).ResizeObserver ??= class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  };
  const host = document.createElement('div');
  document.body.appendChild(host);
  return new Designer(host) as any;
}

describe('commitFormula move semantics (battery formula.afterEnter / formula.afterTab)', () => {
  let d: any;
  afterEach(() => {
    d?.destroy?.();
    d = undefined;
  });

  it('moves DOWN like Enter, RIGHT like Tab, and not at all for the commit button', () => {
    d = mountDesigner();
    const sheet = d.getWorkbook().getActiveSheet();
    sheet.setActiveCell(20, 0);
    sheet.setSelection(20, 0, 1, 1);
    commitFormula(d, '49', 'down');
    expect(sheet.getValue(20, 0)).toBe(49);
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      21, 0,
    ]);
    commitFormula(d, '81', 'right');
    expect(sheet.getValue(21, 0)).toBe(81);
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      21, 1,
    ]);
    commitFormula(d, '121');
    expect(sheet.getValue(21, 1)).toBe(121);
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      21, 1,
    ]);
  });

  it('clamps at the sheet edge and keeps a multi-cell selection in place', () => {
    d = mountDesigner();
    const sheet = d.getWorkbook().getActiveSheet();
    const R = sheet.getRowCount() - 1;
    const C = sheet.getColumnCount() - 1;
    sheet.setActiveCell(R, C);
    sheet.setSelection(R, C, 1, 1);
    commitFormula(d, '1', 'down');
    commitFormula(d, '2', 'right');
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      R,
      C,
    ]);
    sheet.setActiveCell(10, 2);
    sheet.setSelection(10, 2, 3, 3);
    commitFormula(d, '7', 'down');
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      10, 2,
    ]);
    expect(sheet.getValue(10, 2)).toBe(7);
  });
});
