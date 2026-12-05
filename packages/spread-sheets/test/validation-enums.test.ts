import { expect, it, vi } from 'vitest';
import { GC } from '../lib/main.ts';
import { drawValidationHighlight } from '../lib/rendering/validation-highlight.ts';
import type { WorkbookRenderer } from '../lib/rendering.ts';

const {
  ConditionalFormatting: CF,
  DataValidation: DV,
  Workbook,
} = GC.Spread.Sheets;

it('uses the public date, quarter and color comparison codes in shared predicates', () => {
  const sheet = new Workbook().getActiveSheet();
  sheet.getCell(0, 0).backColor('#ff0000');
  const color = new CF.Condition(CF.ConditionType.colorCondition, {
    compareType: CF.ColorCompareType.backgroundColor,
    expected: '#ff0000',
  });
  expect(color.evaluate(sheet, 0, 0, null)).toBe(true);
  sheet.getCell(0, 0).backColor('#0000ff');
  expect(color.evaluate(sheet, 0, 0, null)).toBe(false);
  const date = new CF.Condition(CF.ConditionType.dateCondition, {
    compareType: CF.DateCompareType.after,
    expected: new Date(2024, 0, 1),
  });
  expect(date.evaluate(null, 0, 0, new Date(2024, 0, 2))).toBe(true);
  expect(date.evaluate(null, 0, 0, new Date(2024, 0, 1))).toBe(false);
  const quarter = CF.Condition.fromQuarter(CF.QuarterType.quarter2);
  expect(quarter.evaluate(null, 0, 0, new Date(2024, 5, 30))).toBe(true);
  expect(quarter.evaluate(null, 0, 0, new Date(2024, 6, 1))).toBe(false);
});

it('combines child predicates using AND and evaluates custom formula operands', () => {
  const sheet = new Workbook().getActiveSheet();
  const condition = new CF.Condition(CF.ConditionType.relationCondition, {
    compareType: CF.LogicalOperators.and,
    item1: new CF.Condition(CF.ConditionType.numberCondition, {
      compareType: CF.GeneralComparisonOperators.greaterThan,
      expected: 0,
    }),
    item2: new CF.Condition(CF.ConditionType.numberCondition, {
      compareType: CF.GeneralComparisonOperators.lessThan,
      expected: 10,
    }),
  });
  expect(condition.evaluate(sheet, 0, 0, 5)).toBe(true);
  expect(condition.evaluate(sheet, 0, 0, 12)).toBe(false);
  const formula = new CF.Condition(CF.ConditionType.formulaCondition, {
    customValueType: CF.CustomValueType.formula,
    formula: 'A1>0',
  });
  sheet.setValue(0, 0, 1);
  expect(formula.evaluate(sheet, 1, 0, null)).toBe(true);
  sheet.setValue(0, 0, -1);
  expect(formula.evaluate(sheet, 1, 0, null)).toBe(false);
});

it('preserves the public alert result codes even though the core does not dispatch them', () => {
  expect(DV.DataValidationResult.forceApply).toBe(0);
  expect(DV.DataValidationResult.discard).toBe(1);
  expect(DV.DataValidationResult.retry).toBe(2);
});

it('routes highlight enum values to their respective canvas primitives and positions', () => {
  const calls = {
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
  };
  // The painter only needs these canvas methods and writable style properties.
  const ctx = calls as unknown as CanvasRenderingContext2D;
  // No image is supplied, so the painter never reads the renderer or schedules image loading.
  const renderer = {} as WorkbookRenderer;
  const rect = { x: 0, y: 0, width: 40, height: 18 };
  drawValidationHighlight(
    renderer,
    ctx,
    { type: DV.HighlightType.circle },
    rect,
  );
  expect(calls.ellipse).toHaveBeenCalledWith(20, 9, 24, 13, 0, 0, Math.PI * 2);
  drawValidationHighlight(
    renderer,
    ctx,
    { type: DV.HighlightType.dogEar },
    rect,
  );
  expect(calls.moveTo).toHaveBeenCalledWith(29, 1);
  drawValidationHighlight(
    renderer,
    ctx,
    { type: DV.HighlightType.icon, position: DV.HighlightPosition.bottomRight },
    rect,
  );
  expect(calls.arc).toHaveBeenLastCalledWith(31, 9, 7, 0, Math.PI * 2);
  drawValidationHighlight(
    renderer,
    ctx,
    { type: DV.HighlightType.icon, position: DV.HighlightPosition.topLeft },
    rect,
  );
  expect(calls.arc).toHaveBeenLastCalledWith(9, 9, 7, 0, Math.PI * 2);
});
