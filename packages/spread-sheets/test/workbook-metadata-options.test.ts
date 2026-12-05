import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { tabStripGeometry } from '../lib/rendering/tab-geometry.ts';

const SS = GC.Spread.Sheets;

it('stores custom document properties and tab styles independently and restores their JSON records', () => {
  const workbook = new SS.Workbook();
  const properties = workbook.docProps.customDocPropsManager;
  const styles = workbook.sheetTabStyles;
  const state = SS.SheetTabState.normal;
  const style = { backColor: 'gold' };
  properties.add('Reviewed', true);
  properties.add('Count', 12);
  properties.add('Ignored', 'destination', true);
  styles.add(state, style);
  style.backColor = 'red';
  expect(properties.get('Ignored')).toBeUndefined();
  expect(styles.all()).toEqual({ Sheet1: { [state]: { backColor: 'gold' } } });
  const restored = new SS.Workbook();
  restored.fromJSON(workbook.toJSON());
  expect(restored.docProps.customDocPropsManager.all()).toEqual([
    { name: 'Reviewed', value: true },
    { name: 'Count', value: 12 },
  ]);
  expect(restored.sheetTabStyles.all()).toEqual(styles.all());
  restored.sheetTabStyles.remove(state, ['Sheet1']);
  restored.docProps.customDocPropsManager.remove('Reviewed');
  expect(restored.sheetTabStyles.all()).toEqual({});
  expect(restored.docProps.customDocPropsManager.all()).toEqual([
    { name: 'Count', value: 12 },
  ]);
  expect(styles.all()).toHaveProperty('Sheet1');
});

it('round-trips workbook layout preferences, including currently unapplied options', () => {
  const workbook = new SS.Workbook();
  const options = {
    allowDragHeaderToMove: SS.AllowDragHeaderToMove.both,
    allSheetsListVisible: SS.AllSheetsListVisibility.show,
    autoFitType: SS.AutoFitType.cellWithHeader,
    rowResizeMode: SS.ResizeMode.split,
    resizeZeroIndicator: SS.ResizeZeroIndicator.default,
    scrollbarAppearance: SS.ScrollbarAppearance.mobile,
    showResizeTip: SS.ShowResizeTip.column,
    showScrollTip: SS.ShowScrollTip.vertical,
    tabStripPosition: SS.TabStripPosition.left,
  };
  Object.assign(workbook.options, options);
  const sheet = workbook.getActiveSheet();
  sheet.options.rowHeaderAutoText = SS.HeaderAutoText.blank;
  const restored = new SS.Workbook();
  restored.fromJSON(workbook.toJSON());
  expect(restored.options).toMatchObject(options);
  expect(restored.getActiveSheet().options.rowHeaderAutoText).toBe(
    SS.HeaderAutoText.blank,
  );
  const geometry = tabStripGeometry(800, 400, restored.options);
  expect(geometry).toMatchObject({
    vertical: true,
    stripX: 0,
    splitter: false,
  });
  expect(geometry.viewportX).toBe(geometry.stripWidth);
});

it('addresses cells by sheet area and includes headers in whole-axis HTML exports', () => {
  const sheet = new SS.Worksheet('Data');
  sheet.setRowCount(2);
  sheet.setColumnCount(2);
  sheet.setValue(0, 0, 'Amount', SS.SheetArea.colHeader);
  sheet.setValue(0, 0, 42, SS.SheetArea.viewport);
  expect(sheet.getValue(0, 0, SS.SheetArea.colHeader)).toBe('Amount');
  expect(sheet.getValue(0, 0, SS.SheetArea.viewport)).toBe(42);
  const whole = sheet.getRange(0, -1, 1, -1);
  expect(whole.toHtml(SS.HeaderOptions.columnHeaders, false)).toContain(
    'Amount',
  );
  expect(whole.toHtml(SS.HeaderOptions.noHeaders, false)).not.toContain(
    'Amount',
  );
  sheet.selectionPolicy(SS.SelectionPolicy.single);
  sheet.selectionUnit(SS.SelectionUnit.row);
  sheet.setSelection(0, 0, 1, 2);
  expect(sheet.selectionPolicy()).toBe(SS.SelectionPolicy.single);
  expect(sheet.selectionUnit()).toBe(SS.SelectionUnit.row);
  expect(sheet.getSelections()[0]).toMatchObject({
    row: 0,
    col: 0,
    rowCount: 1,
    colCount: 2,
  });
});

it('changes active sheet when hidden, while veryHidden remains a distinct stored value', () => {
  const workbook = new SS.Workbook(undefined, { sheetCount: 2 });
  const first = workbook.getSheet(0);
  first.visible(SS.SheetTabVisible.veryHidden);
  expect(first.visible()).toBe(SS.SheetTabVisible.veryHidden);
  expect(workbook.getActiveSheet()).toBe(first);
  first.visible(SS.SheetTabVisible.hidden);
  expect(workbook.getActiveSheet()).toBe(workbook.getSheet(1));
  first.visible(SS.SheetTabVisible.visible);
  expect(first.visible()).toBe(SS.SheetTabVisible.visible);
});
