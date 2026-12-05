import { expect, it } from 'vitest';
import * as GC from '@mescius/spread-sheets';
import * as tableSheetAddon from '@sheetsmith/spread-sheets-tablesheet';

const { Workbook, SheetType, TableSheet } = GC.Spread.Sheets;

it('binds, sorts and filters a TableSheet through the typed public entry', async () => {
  expect(Object.keys(tableSheetAddon)).toEqual([]);
  const workbook = new Workbook(undefined, { sheetCount: 0 });
  try {
    const table = workbook.dataManager().addTable('people', {
      data: [
        { id: 1, name: 'Ada' },
        { id: 2, name: 'Ben' },
      ],
      schema: {
        columns: {
          id: { dataType: 'number' },
          name: { dataType: 'string' },
        },
      },
    });
    const view = table.addView('directory', ['id', 'name']);
    await view.fetch();
    // Row access exists at runtime but is absent from the published View type.
    if (!('getRowData' in view) || typeof view.getRowData !== 'function') {
      throw new Error('Expected a bound record reader');
    }

    const sheet: unknown = workbook.addSheetTab(
      0,
      'People',
      SheetType.tableSheet,
    );
    expect(sheet).toBeInstanceOf(TableSheet.TableSheet);
    if (!(sheet instanceof TableSheet.TableSheet)) {
      throw new Error('Expected a table sheet');
    }
    sheet.setDataView(view);
    expect(sheet.getDataView()).toBe(view);
    expect(workbook.getSheetTab('People')).toBe(sheet);
    expect(workbook.getSheetTabCount()).toBe(1);
    expect(view.visibleLength()).toBe(2);
    expect(view.getRowData(0)).toMatchObject({ id: 1, name: 'Ada' });

    sheet.sort([{ field: 'id', ascending: false }]);
    expect(sheet.sort()[0]?.ascending).toBe(false);
    expect(view.getRowData(0)).toMatchObject({ id: 2, name: 'Ben' });
    sheet.filter([{ field: 'name', values: [{ value: 'Ada' }] }]);
    expect(view.visibleLength()).toBe(1);
    expect(view.getRowData(0)).toMatchObject({ id: 1, name: 'Ada' });
    sheet.removeFilter();
    expect(view.visibleLength()).toBe(2);
    sheet.removeSort();
    expect(view.getRowData(0)).toMatchObject({ id: 1, name: 'Ada' });

    workbook.removeSheetTab('People');
    expect(workbook.getSheetTabCount()).toBe(0);
  } finally {
    workbook.destroy();
  }
});
