// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 159 (Formulas tab, probe `.probe/t159/w33-verify2.json` + `w35-ce-panel.json` on the live
 * trial): switching to Manual calculation must keep the LAST computed values on the trial —
 * `wb.options.calculationMode = manual` alone does nothing to pending work (edits stay stale only
 * because nothing queues), while our previous `suspendCalcService(true)` DISCARDED them
 * (`afterResume` still answered 5 for `=A10+B10` after A10 was edited to 100). The trial's
 * Manual + Calculate Now flow answers 13 (`.probe/t159` F9 battery: base 5 -> edit -> stale 5 ->
 * Calculate Now -> 13), and a later Automatic switch keeps that result (recalc on resume is
 * suppressed). Same for switching back from Manual: resume WITHOUT recalculating.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { Designer } from '../lib/main.ts';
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

describe('TASK 159 manual calculation keeps the last results (trial)', () => {
  let d: any;
  afterEach(() => {
    d?.destroy?.();
    d = undefined;
  });

  it('manual does not drop queued work: Calculate Now answers the edited values', async () => {
    d = mountDesigner();
    const wb = d.getWorkbook();
    const sheet = wb.getActiveSheet();
    sheet.setValue(9, 0, 2);
    sheet.setValue(9, 1, 3);
    sheet.setFormula(9, 2, '=A10+B10');
    await Promise.resolve();
    expect(sheet.getValue(9, 2)).toBe(5);
    d.setCalculationMode('manual');
    sheet.setValue(9, 0, 10);
    expect(sheet.getValue(9, 2), 'manual keeps the last computed value').toBe(
      5,
    );
    d.calculate(true);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(
      sheet.getValue(9, 2),
      'Calculate Now picks up the pending edit',
    ).toBe(13);
    d.setCalculationMode('automatic');
    expect(
      sheet.getValue(9, 2),
      'back to automatic keeps the calculated result',
    ).toBe(13);
    sheet.setValue(9, 0, 20);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(sheet.getValue(9, 2), 'automatic calculates live again').toBe(23);
  });

  it('Calculate Sheet / Shift+F9 recalculates the ACTIVE sheet only (trial `.probe/f159/w20-calc.json`: other sheets stay stale)', async () => {
    d = mountDesigner();
    const wb = d.getWorkbook();
    wb.addSheet(1);
    const alpha = wb.getSheet(0);
    const beta = wb.getSheet(1);
    alpha.name('Alpha');
    beta.name('Beta');
    alpha.setValue(0, 0, 5);
    alpha.setFormula(0, 1, '=SUM(A1:A2)');
    beta.setFormula(0, 2, '=Alpha!A1*2');
    wb.setActiveSheetIndex(0);
    d.setCalculationMode('manual');
    alpha.setValue(0, 0, 100);
    expect(alpha.getValue(0, 1), 'manual: stale').toBe(5);
    d.calculate(false); // Calculate Sheet / Shift+F9
    expect(alpha.getValue(0, 1), 'the active sheet is recalculated').toBe(100);
    expect(
      beta.getValue(0, 2),
      'the other sheet keeps its old value (trial: 10)',
    ).toBe(10);
    alpha.setValue(0, 0, 200);
    d.calculate(true); // Calculate Now / F9
    expect(beta.getValue(0, 2), 'the whole workbook is recalculated').toBe(400);
    d.setCalculationMode('automatic');
    alpha.setValue(0, 0, 4);
    expect(alpha.getValue(0, 1)).toBe(4);
    expect(beta.getValue(0, 2)).toBe(8);
  });
});
