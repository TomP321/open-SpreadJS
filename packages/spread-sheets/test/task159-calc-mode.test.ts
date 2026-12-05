/**
 * TASK 159 — `Workbook.options.calculationMode` and `calculate(type, sheetName)` against the 19.2.5 trial.
 * Reference: live both-sides script `.probe/f159/cm2.mjs` (apps/designer-compare): sheets Alpha
 * (A1=5, B1=SUM(A1:A2), B2=Beta!C1+1) and Beta (C1=Alpha!A1*2); every row of the table below is the trial's
 * answer "B1,Beta!C1,B2,B3" after the step (B3 holds `=A1*3`, written while the mode was active).
 *
 * Manual (1): edits recalculate nothing, a formula written NOW is evaluated on its own, `calculate(all)` /
 * `calculate(minimal)` / `calculate(0, '<sheet>')` recalculate all / the dirty ones / one sheet, `Worksheet.recalcAll()`
 * is inert, leaving Manual does not recalculate. Partial (2) behaves like Automatic.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

function setup(mode: number) {
  const wb = new GC.Spread.Sheets.Workbook(undefined, { sheetCount: 2 });
  const alpha = wb.getSheet(0),
    beta = wb.getSheet(1);
  alpha.name('Alpha');
  beta.name('Beta');
  alpha.setValue(0, 0, 5);
  alpha.setFormula(0, 1, '=SUM(A1:A2)');
  alpha.setFormula(1, 1, '=Beta!C1+1');
  beta.setFormula(0, 2, '=Alpha!A1*2');
  const read = (): string =>
    [
      alpha.getValue(0, 1),
      beta.getValue(0, 2),
      alpha.getValue(1, 1),
      alpha.getValue(2, 1) ?? '',
    ].join(',');
  expect(read()).toBe('5,10,11,');
  wb.options.calculationMode = mode;
  return { wb, alpha, beta, read };
}

describe('TASK 159 calculationMode (trial parity)', () => {
  it('Manual: the trial table', () => {
    const { wb, alpha, read } = setup(1);
    expect(wb.options.calculationMode).toBe(1);
    alpha.setValue(0, 0, 10);
    expect(read(), 'edit').toBe('5,10,11,');
    alpha.setFormula(2, 1, '=A1*3');
    expect(read(), 'new formula evaluates itself').toBe('5,10,11,30');
    alpha.setValue(0, 0, 11);
    wb.calculate(0, 'Beta');
    expect(read(), 'calculate(0, Beta)').toBe('5,22,11,30');
    alpha.setValue(0, 0, 12);
    wb.calculate(0, 'Alpha');
    expect(read(), 'calculate(0, Alpha)').toBe('12,22,23,36');
    alpha.setValue(0, 0, 13);
    wb.calculate(2);
    expect(read(), 'calculate(minimal) recalculates the dirty cells').toBe(
      '13,26,27,39',
    );
    alpha.setValue(0, 0, 14);
    wb.calculate(0);
    expect(read(), 'calculate(all)').toBe('14,28,29,42');
    alpha.setValue(0, 0, 15);
    alpha.recalcAll();
    expect(read(), 'recalcAll is inert in Manual').toBe('14,28,29,42');
    alpha.setValue(0, 0, 16);
    wb.calculate(1);
    expect(read(), 'calculate(rebuild)').toBe('16,32,33,48');
    alpha.setValue(0, 0, 17);
    wb.options.calculationMode = 0;
    expect(read(), 'leaving Manual does not recalculate').toBe('16,32,33,48');
    alpha.setValue(0, 0, 18);
    expect(read(), 'Automatic again').toBe('18,36,37,54');
  });

  it('Partial behaves like Automatic', () => {
    const { wb, alpha, read } = setup(2);
    expect(wb.options.calculationMode).toBe(2);
    alpha.setValue(0, 0, 10);
    expect(read()).toBe('10,20,21,');
    alpha.setFormula(2, 1, '=A1*3');
    expect(read()).toBe('10,20,21,30');
    alpha.setValue(0, 0, 15);
    alpha.recalcAll();
    expect(read()).toBe('15,30,31,45');
  });

  it('a workbook created in Manual mode starts manual', () => {
    const wb = new GC.Spread.Sheets.Workbook(undefined, {
      sheetCount: 1,
      calculationMode: 1,
    } as never);
    const sheet = wb.getSheet(0);
    sheet.setValue(0, 0, 1);
    sheet.setFormula(0, 1, '=A1+1');
    expect(sheet.getValue(0, 1)).toBe(2);
    sheet.setValue(0, 0, 5);
    expect(sheet.getValue(0, 1), 'stale until calculate()').toBe(2);
    wb.calculate();
    expect(sheet.getValue(0, 1)).toBe(6);
  });
});
