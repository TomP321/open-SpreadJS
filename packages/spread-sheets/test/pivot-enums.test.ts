import { expect, it } from 'vitest';
import { GC, Pivot } from '../lib/main.ts';
import type { GC as EnumRoot } from '../lib/generated/enums.ts';
import { valueFilterItems } from '../lib/pivot/filter-value.ts';

// The runtime namespace merges both sets of public enum declarations.
const calculation = Pivot as unknown as typeof EnumRoot.Pivot;
const report = GC.Spread.Pivot as unknown as typeof EnumRoot.Spread.Pivot;

function build() {
  const workbook = new GC.Spread.Sheets.Workbook(undefined, { sheetCount: 2 });
  const data = workbook.getSheet(0);
  data.name('Data');
  data.setArray(0, 0, [
    ['Buyer', 'Amount', 'Date'],
    ['Alice', 10, new Date(2022, 0, 1)],
    ['Bob', 30, new Date(2023, 0, 1)],
    ['Carol', 60, new Date(2023, 1, 1)],
  ]);
  const sheet = workbook.getSheet(1);
  const pivot = sheet.pivotTables.add(
    'Summary',
    'Data!A1:C4',
    0,
    0,
    report.PivotTableLayoutType.compact,
    'Medium2',
  );
  pivot.add('Buyer', 'Buyer', report.PivotTableFieldType.rowField);
  pivot.add(
    'Amount',
    'Amount',
    report.PivotTableFieldType.valueField,
    calculation.SubtotalType.sum,
  );
  function cell(row: number, col: number): unknown {
    const range = pivot.getRange().content!;
    return sheet.getValue(range.row + row, range.col + col);
  }
  return { workbook, sheet, pivot, cell };
}

it('applies caption, aggregate and ranked-item filters using the public codes', () => {
  const { cell, pivot } = build();
  pivot.labelFilter('Buyer', {
    conditionByName: 'Buyer',
    condition: {
      conType: calculation.PivotConditionType.caption,
      val: ['A'],
      operator: calculation.PivotCaptionFilterOperator.beginsWith,
    },
  });
  expect(cell(1, 0)).toBe('Alice');
  expect(cell(2, 0)).toBe('Grand Total');
  pivot.labelFilter('Buyer', null);
  pivot.valueFilter('Buyer', {
    conditionByName: 'Amount',
    condition: {
      conType: calculation.PivotConditionType.value,
      val: [20],
      operator: calculation.PivotValueFilterOperator.greaterThan,
    },
  });
  expect(cell(1, 0)).toBe('Bob');
  expect(cell(2, 0)).toBe('Carol');
  const bottom = {
    conditionByName: 'Amount',
    condition: {
      conType: calculation.PivotConditionType.top10,
      val: 1,
      operator: calculation.PivotTop10FilterOperator.bottom,
      type: calculation.PivotTop10FilterType.count,
    },
  };
  const scores = new Map([
    ['Alice', 10],
    ['Bob', 30],
    ['Carol', 60],
  ]);
  expect(
    valueFilterItems(
      { ...bottom, kind: 'condition' },
      [...scores.keys()],
      (name) => scores.get(name) ?? null,
    ),
  ).toEqual(['Alice']);
  pivot.valueFilter('Buyer', bottom);
  expect(pivot.valueFilter('Buyer')).toEqual(bottom);
  // Layout computes ranking again after filtering the source rows; the second pass sees null scores.
  expect(cell(1, 0)).toBe('Carol');
  expect(cell(2, 0)).toBe('Grand Total');
});

it('groups dates and tags the derived source field', () => {
  const { pivot } = build();
  pivot.group({
    originFieldName: 'Date',
    dateGroups: [{ by: calculation.DateGroupType.years }],
  });
  expect(pivot.getSourceFields()).toContainEqual({
    name: 'Years (Date)',
    fieldType: calculation.PivotSourceFieldType.isGroupField,
  });
  pivot.add(
    'Years (Date)',
    'Years (Date)',
    report.PivotTableFieldType.rowField,
  );
  expect(pivot.getItemsByField('Years (Date)')).toContain('2023');
});

it('writes raw ratios and retains relative show-as settings without applying them', () => {
  const { cell, pivot } = build();
  pivot.showDataAs('Amount', {
    showDataAs: calculation.PivotShowDataAs.percentOfTotal,
  });
  expect(cell(1, 1)).toBeCloseTo(0.1);
  expect(cell(2, 1)).toBeCloseTo(0.3);
  const relative = {
    showDataAs: calculation.PivotShowDataAs.difference,
    baseFieldName: 'Buyer',
    baseFieldItemType: calculation.PivotShowDataAsBaseItemType.previous,
  };
  pivot.showDataAs('Amount', relative);
  expect(pivot.showDataAs('Amount')).toEqual(relative);
  expect(cell(1, 1)).toBe(10);
});

it('excludes calculated item contributions and retains report placement metadata', () => {
  const { workbook, sheet, pivot, cell } = build();
  pivot.addCalcItem('Buyer', 'Combined', '=Buyer[Alice]+Buyer[Bob]');
  expect(cell(4, 1)).toBe(40);
  pivot.options.calcItemAggregation = report.CalcItemAggregation.exclude;
  pivot.options.displayFieldsInPageFilterArea =
    report.DisplayFields.overThenDown;
  pivot.refresh();
  expect(cell(4, 1)).toBeNull();
  expect(cell(5, 1)).toBe(100);
  expect(workbook.toJSON()).toMatchObject({
    sheets: { [sheet.name()]: { pivotTables: [{ pageOverThenDown: true }] } },
  });
});

it('exposes the unsupported date and reference codes and resolves supported theme areas', () => {
  const { pivot } = build();
  expect([
    calculation.PivotAdvancedDateFilterBy.month,
    calculation.PivotAdvancedDateFilterBy.year,
  ]).toEqual([1, 3]);
  expect([
    calculation.PivotDateFilterOperator.before,
    calculation.PivotDateFilterOperator.thisMonth,
  ]).toEqual([2, 12]);
  expect([report.PivotAreaAxisType.row, report.PivotAreaAxisType.col]).toEqual([
    0, 1,
  ]);
  expect([
    report.PivotAreaReference.cellReference,
    report.PivotAreaReference.getPivotData,
  ]).toEqual([0, 1]);
  expect(pivot.getStyle({ type: report.PivotAreaType.button })).toBeUndefined();
  expect(pivot.getStyle({ type: report.PivotAreaType.all })).toBeDefined();
});
