import { expect, it } from 'vitest';
import * as GC from '@mescius/spread-sheets';
import * as reportAddon from '@sheetsmith/spread-sheets-reportsheet-addon';

it('expands a fetched table and generates report pages through the public package entry', async () => {
  expect(Object.keys(reportAddon)).toEqual([]);
  const workbook = new GC.Spread.Sheets.Workbook(undefined, { sheetCount: 0 });
  try {
    await workbook
      .dataManager()
      .addTable('Orders', {
        data: [{ item: 'Pen' }, { item: 'Pen' }, { item: 'Pad' }],
      })
      .fetch();
    const report = workbook.addSheetTab(
      0,
      'Orders',
      GC.Spread.Sheets.SheetType.reportSheet,
    );
    expect(report).toBeInstanceOf(GC.Spread.Report.ReportSheet);
    if (!(report instanceof GC.Spread.Report.ReportSheet)) {
      throw new Error('Report tab was not created');
    }

    const template = report.getTemplate();
    expect(template).toBeInstanceOf(GC.Spread.Report.TemplateSheet);
    template.setTemplateCell(0, 0, { type: 'List', binding: 'Orders[item]' });
    report.refresh();
    expect(report.renderMode()).toBe('Preview');
    expect(report.getRange()).toMatchObject({
      row: 0,
      col: 0,
      rowCount: 3,
      colCount: 1,
    });
    expect([0, 1, 2].map((row) => report.getValue(row, 0))).toEqual([
      'Pen',
      'Pen',
      'Pad',
    ]);
    expect(report.generatePageSheets(false)).toEqual([]);

    template.setPaginationSetting({
      rowPagination: { paginationDataCell: 'A1', rowCountPerPage: 2 },
    });
    report.renderMode('PaginatedPreview');
    expect(report.getPagesCount()).toBe(2);
    expect(report.currentPage()).toBe(0);
    expect(report.getRange()).toMatchObject({
      row: 0,
      col: 0,
      rowCount: 2,
      colCount: 1,
    });
    expect([0, 1].map((row) => report.getValue(row, 0))).toEqual([
      'Pen',
      'Pen',
    ]);
    report.currentPage(1);
    expect(report.currentPage()).toBe(1);
    expect(report.getRange()).toMatchObject({
      row: 0,
      col: 0,
      rowCount: 1,
      colCount: 1,
    });
    expect(report.getValue(0, 0)).toBe('Pad');

    const sheetCount = workbook.getSheetCount();
    const tabCount = workbook.getSheetTabCount();
    const pages = report.generatePageSheets(false);
    expect(pages.map((page) => page.name())).toEqual(['Orders-1', 'Orders-2']);
    expect(
      pages.map((page) => [page.getRowCount(), page.getColumnCount()]),
    ).toEqual([
      [2, 1],
      [1, 1],
    ]);
    expect(
      pages.map((page) => page.getArray(0, 0, page.getRowCount(), 1)),
    ).toEqual([[['Pen'], ['Pen']], [['Pad']]]);
    expect(workbook.getSheetCount()).toBe(sheetCount);
    expect(workbook.getSheetTabCount()).toBe(tabCount);
    expect(report.currentPage()).toBe(1);
    expect(report.getValue(0, 0)).toBe('Pad');
  } finally {
    workbook.destroy();
  }
});
