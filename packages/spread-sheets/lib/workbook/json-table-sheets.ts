import { TableSheet, tableSheetDefaultOptions } from '../tablesheet/index.ts';
import { clone } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import type { SerializationOptions } from '../sheet-common.ts';
import type { Workbook } from '../workbook.ts';

export function serializeTableSheets(
  this: Workbook,
  result: JsonRecord,
  options: SerializationOptions,
): number {
  const tableSheets = this.sheets.flatMap((sheet, index) => {
    if (!(sheet instanceof TableSheet)) return [];
    const view = sheet.getDataView();
    const rowFilter = sheet._serializeSortFilter();
    const templates = sheet._namedCellTemplates();
    // Trial addition keys (probe .probe/api-sweep-item2d.json `additionA`): grouping,
    // rowFilter, full options blob, rowActionOptions, currentTheme and defaults.
    // Grouping/sort/filter state travels in view.groupInfo/filterInfo and in
    // rowFilter.sortMap/filterItemMap, exactly like the trial serializes them.
    const addition = {
      dataView: view && { name: view.name, tableName: view._tableName() },
      freeHeader: sheet.applyFreeHeaderArea(),
      grouping: { outlinePosition: sheet.groupOutlinePosition() },
      ...(Object.keys(templates).length
        ? { namedCellTemplates: templates }
        : {}),
      options: tableSheetDefaultOptions(sheet.getTableTheme()),
      rowActionOptions: clone(sheet.rowActionOptions()),
      currentTheme: clone(sheet.getTableTheme()?.toJSON?.() ?? null),
      defaults: { rowHeight: 30, colHeaderRowHeight: 30 },
      rowFilter,
    };
    const sheetJson = sheet.toJSON(options);
    sheet._serializeBoundCells(sheetJson);
    sheet._serializeBuiltInNames(sheetJson);
    if (sheetJson.theme === 'Office') sheetJson.theme = 'Office2007'; // the trial names the default tab theme Office2007
    return [
      [
        sheet.name(),
        {
          ...sheetJson,
          rowFilter,
          sheetType: 0,
          addition,
          index,
          order: index,
        },
      ],
    ];
  });
  if (tableSheets.length) {
    result.sheetTabs = Object.fromEntries(tableSheets);
    result.sheetTabCount = tableSheets.length;
  }
  return tableSheets.length;
}
