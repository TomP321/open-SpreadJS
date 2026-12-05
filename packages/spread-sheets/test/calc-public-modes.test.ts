import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook, CalculationMode, CalculationType, CalcEngine } =
  GC.Spread.Sheets;
const { AsyncFunction, AsyncFunctionEvaluateMode } =
  GC.Spread.CalcEngine.Functions;

it('applies named calculation modes and distinguishes regular from minimal in manual mode', () => {
  const workbook = new Workbook();
  try {
    const sheet = workbook.getActiveSheet();
    sheet.setValue(0, 0, 2);
    sheet.setFormula(0, 1, 'A1*3');
    workbook.options.calculationMode = CalculationMode.manual;
    sheet.setValue(0, 0, 4);
    expect(sheet.getValue(0, 1)).toBe(6);
    workbook.calculate(CalculationType.regular);
    expect(sheet.getValue(0, 1)).toBe(6);
    workbook.calculate(CalculationType.minimal);
    expect(sheet.getValue(0, 1)).toBe(12);
    workbook.options.calculationMode = CalculationMode.partial;
    sheet.setValue(0, 0, 5);
    expect(sheet.getValue(0, 1)).toBe(15);
    workbook.options.calculationMode = CalculationMode.auto;
    sheet.setValue(0, 0, 6);
    expect(sheet.getValue(0, 1)).toBe(18);
  } finally {
    workbook.destroy();
  }
});

it('exposes async schedule codes, but does not invoke the async evaluation hook', async () => {
  class Deferred extends AsyncFunction {
    asyncCalls = 0;
    constructor() {
      super('DEFERRED', 0, 0);
    }
    override evaluate() {
      return 7;
    }
    override evaluateAsync() {
      this.asyncCalls++;
      return 11;
    }
    override evaluateMode() {
      return AsyncFunctionEvaluateMode.onInterval;
    }
  }
  const workbook = new Workbook();
  try {
    const fn = new Deferred();
    expect(new AsyncFunction().evaluateMode()).toBe(
      AsyncFunctionEvaluateMode.onRecalculation,
    );
    expect(AsyncFunctionEvaluateMode.calculateOnce).toBe(1);
    expect(fn.evaluateMode()).toBe(2);
    workbook.addCustomFunction(fn);
    const sheet = workbook.getActiveSheet();
    sheet.setFormula(0, 0, 'DEFERRED()');
    expect(sheet.getValue(0, 0)).toBe(7);
    await expect(
      CalcEngine.evaluateFormulaAsync(sheet, 'DEFERRED()'),
    ).resolves.toBe(7);
    expect(fn.asyncCalls).toBe(0);
  } finally {
    workbook.destroy();
  }
});
