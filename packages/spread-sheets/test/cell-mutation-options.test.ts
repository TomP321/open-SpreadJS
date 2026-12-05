import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const SS = GC.Spread.Sheets;

it('acknowledges inserted, deleted and dirty rows independently using the public mask', () => {
  const sheet = new SS.Workbook().getActiveSheet();
  sheet.setDataSource([{ a: 1 }, { a: 2 }, { a: 3 }]);
  sheet.setValue(0, 0, 'edited');
  sheet.addRows(2, 1);
  sheet.deleteRows(1, 1);
  expect(sheet.getDirtyRows()).toHaveLength(1);
  expect(sheet.getInsertRows()).toHaveLength(1);
  expect(sheet.getDeletedRows()).toHaveLength(1);

  sheet.clearPendingChanges({
    clearType:
      SS.ClearPendingChangeType.insert | SS.ClearPendingChangeType.delete,
  });
  expect(sheet.getDirtyRows()).toHaveLength(1);
  expect(sheet.getInsertRows()).toEqual([]);
  expect(sheet.getDeletedRows()).toEqual([]);
  sheet.clearPendingChanges({ clearType: SS.ClearPendingChangeType.dirty });
  expect(sheet.getDirtyRows()).toEqual([]);
  expect(sheet.getValue(0, 0)).toBe('edited');
});

it('selects header cells only for whole-axis HTML output', () => {
  const sheet = new SS.Worksheet('Headers');
  sheet.setRowCount(2);
  sheet.setColumnCount(2);
  sheet.setValue(0, 0, 'First');
  const range = sheet.getRange(-1, -1, -1, -1);
  const withoutHeaders = range.toHtml(
    SS.CopyPasteHeaderOptions.noHeaders,
    false,
  );
  const withRows = range.toHtml(SS.CopyPasteHeaderOptions.rowHeaders, false);
  const withColumns = range.toHtml(
    SS.CopyPasteHeaderOptions.columnHeaders,
    false,
  );
  const withAll = range.toHtml(SS.CopyPasteHeaderOptions.allHeaders, false);
  expect(withoutHeaders.match(/<td\b/g)).toHaveLength(4);
  expect(withRows.match(/<td\b/g)).toHaveLength(6);
  expect(withColumns.match(/<td\b/g)).toHaveLength(6);
  expect(withAll.match(/<td\b/g)).toHaveLength(9);
  expect(withAll).toContain('First');
  expect(
    sheet
      .getRange(0, 0, 1, 1)
      .toHtml(SS.CopyPasteHeaderOptions.allHeaders, false),
  ).toBe(
    sheet
      .getRange(0, 0, 1, 1)
      .toHtml(SS.CopyPasteHeaderOptions.noHeaders, false),
  );
});

it('exposes the stable codes for range and paste options that lack core dispatch', () => {
  expect([SS.InsertShiftCell.right, SS.InsertShiftCell.down]).toEqual([0, 1]);
  expect([
    SS.InvalidOperationType.setFormula,
    SS.InvalidOperationType.changePartOfArrayFormula,
    SS.InvalidOperationType.editProtected,
    SS.InvalidOperationType.sizeLimitExceeded,
  ]).toEqual([0, 4, 13, 18]);
  expect([
    SS.PasteOperationOptions.none,
    SS.PasteOperationOptions.add,
    SS.PasteOperationOptions.subtract,
    SS.PasteOperationOptions.multiply,
    SS.PasteOperationOptions.divide,
    SS.PasteOperationOptions.transform,
  ]).toEqual([0, 1, 2, 3, 4, 5]);
  expect([
    SS.TransformScope.byCell,
    SS.TransformScope.byRow,
    SS.TransformScope.byColumn,
    SS.TransformScope.byRange,
  ]).toEqual([0, 1, 2, 3]);
});
