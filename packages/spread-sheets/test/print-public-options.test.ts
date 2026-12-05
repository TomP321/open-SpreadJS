import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { paintLayout } from '../lib/print/paint-layout.ts';

const { Workbook, Print } = GC.Spread.Sheets;

it('centers content on the requested axes within the printable area', () => {
  const sheet = new Workbook().getSheet(0);
  sheet.setValue(0, 0, 'Report');
  const info = sheet.printInfo();
  info
    .showRowHeader(Print.PrintVisibilityType.hide)
    .showColumnHeader(Print.PrintVisibilityType.hide);
  const paginator = new Print.WorksheetPaginator(sheet);
  paginator.paginate();
  const page = paginator._models()[0];
  const expectedX =
    (page.pageImageableArea.width - page.columnPage.contentSize) / 2;
  const expectedY =
    (page.pageImageableArea.height - page.rowPage.contentSize) / 2;
  expect(expectedX).toBeGreaterThan(0);
  expect(expectedY).toBeGreaterThan(0);
  for (const [centering, x, y] of [
    [Print.PrintCentering.none, 0, 0],
    [Print.PrintCentering.horizontal, expectedX, 0],
    [Print.PrintCentering.vertical, 0, expectedY],
    [Print.PrintCentering.both, expectedX, expectedY],
  ]) {
    info.centering(centering);
    const layout = paintLayout(sheet, page, info);
    expect(layout.offsetX).toBeCloseTo(x);
    expect(layout.offsetY).toBeCloseTo(y);
    expect(layout.columns[0].x).toBeCloseTo(page.pageImageableArea.x + x);
    expect(layout.rows[0].y).toBeCloseTo(page.pageImageableArea.y + y);
  }
});

it('retains best-fit and useMax flags without changing the current pagination geometry', () => {
  const sheet = new Workbook().getSheet(0);
  sheet.setValue(0, 0, 'Report');
  const paginator = new Print.WorksheetPaginator(sheet);
  paginator.paginate();
  const before = paginator._models();
  const info = sheet.printInfo();
  info.bestFitColumns(true).bestFitRows(true).useMax(false);
  paginator.paginate();
  expect(paginator._models()).toEqual(before);
  expect(info.toJSON()).toMatchObject({
    bestFitColumns: true,
    bestFitRows: true,
    useMax: false,
  });
});

it('collects page snapshots in workbook order, omitting hidden sheets', () => {
  const workbook = new Workbook(undefined, { sheetCount: 3 });
  workbook.getSheet(0).setValue(0, 0, 'First');
  workbook.getSheet(1).setValue(0, 0, 'Hidden');
  workbook.getSheet(1).visible(false);
  workbook.getSheet(2).setValue(0, 0, 'Last');
  workbook.getSheet(2).printInfo().firstPageNumber(8);
  const paginator = new Print.WorkbookPaginator(workbook);
  paginator.paginate();
  expect(paginator.pageCount()).toBe(2);
  expect(paginator.getSheetPaginator(1)).toBeNull();
  const page = paginator.getPage(1);
  expect(page).toBeInstanceOf(Print.SheetPageInfo);
  expect(page?.sheetIndex()).toBe(2);
  expect(page?.pageNumber()).toBe(8);
  expect(page?.pageNumberInSheet()).toBe(1);
  expect(page?.paperSize()).toEqual({ width: 816, height: 1056 });
  expect(paginator.getPage(2)).toBeUndefined();
});
