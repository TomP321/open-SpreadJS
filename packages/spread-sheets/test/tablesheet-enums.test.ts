import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const {
  TableSheet,
  GroupOutlinePosition,
  GroupLayoutMode,
  ActionType,
  ShowSourceOptions,
} = GC.Spread.Sheets.TableSheet;
const { GroupSort, RowColumnStates } = GC.Spread.Sheets;

it('applies group outline positions to the row header and preserves group descriptors', async () => {
  const view = new GC.Data.DataManager()
    .addTable('sales', { data: [{ region: 'West', amount: 10 }] })
    .addView('detail');
  await view.fetch();
  const sheet = new TableSheet('Sales', view);
  sheet.groupBy([{ field: 'region', sort: GroupSort.full }]);
  expect(sheet.groupBy()).toEqual([{ field: 'region', sort: 3 }]);
  const width = sheet.getColumnWidth(0, 2);
  if (width === undefined) throw new Error('Expected a row-header width');
  sheet.groupOutlinePosition(GroupOutlinePosition.rowHeader);
  expect(sheet.getColumnWidth(0, 2)).toBe(width + 40);
  expect(sheet.groupOutlinePosition()).toBe(GroupOutlinePosition.rowHeader);
  sheet.groupOutlinePosition(GroupOutlinePosition.none);
  expect(sheet.getColumnWidth(0, 2)).toBe(width);
});

it('recognizes active and dirty row state bits but not the unsupported hover bit', async () => {
  const view = new GC.Data.DataManager()
    .addTable('sales', { data: [{ amount: 10 }] })
    .addView('detail');
  await view.fetch();
  const sheet = new TableSheet('Sales', view);
  sheet.setActiveCell(0, 0);
  expect(sheet.hasRowState(RowColumnStates.active, 0)).toBe(true);
  expect(sheet.hasRowState(RowColumnStates.dirty, 0)).toBe(false);
  sheet.setValue(0, 0, 12);
  expect(
    sheet.hasRowState(RowColumnStates.dirty | RowColumnStates.inserted, 0),
  ).toBe(true);
  expect(sheet.hasRowState(RowColumnStates.hover, 0)).toBe(false);
});

it('exposes row-operation, group-layout and source-label codes without implying unsupported behavior', () => {
  expect([
    ActionType.remove,
    ActionType.save,
    ActionType.reset,
    ActionType.addNewEmptyRow,
  ]).toEqual([0, 1, 2, 3]);
  expect([
    GroupLayoutMode.tabular,
    GroupLayoutMode.outline,
    GroupLayoutMode.condensed,
  ]).toEqual([0, 1, 2]);
  expect([
    ShowSourceOptions.none,
    ShowSourceOptions.field,
    ShowSourceOptions.formula,
    ShowSourceOptions.all,
  ]).toEqual([0, 1, 2, 3]);
  expect([
    GroupSort.none,
    GroupSort.group,
    GroupSort.child,
    GroupSort.full,
  ]).toEqual([0, 1, 2, 3]);
});
