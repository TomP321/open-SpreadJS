import { TableSheet } from '../tablesheet/index.ts';
import type { JsonRecord } from '../serialization.ts';
import type { SerializationOptions } from '../sheet-common.ts';
import type { Workbook } from '../workbook.ts';

export function serializePlainSheets(this: Workbook, result: JsonRecord, options: SerializationOptions): Set<object> {
  const plainSheets = Object.fromEntries(this.sheets.flatMap((sheet, index) => sheet instanceof TableSheet ? [] :
    [[sheet.name(), { ...sheet.toJSON(options), index, order: index }]]));
  // TASK 119: every sheet record above comes from `worksheetToJSON`, whose cell tables are
  // built already serialised — the workbook-level tree pass stops at those tables instead of
  // walking a 1M-cell sheet a second time.
  const doneTables = new Set<object>();
  for (const sheet of Object.values(plainSheets) as JsonRecord[]) {
    const data = sheet.data as JsonRecord | undefined;
    if (data?.dataTable) doneTables.add(data.dataTable);
    // TASK 139: keep the sparse outline `items` arrays intact through the workbook tree pass too.
    for (const key of ['rowOutlines', 'columnOutlines'] as const)
      if (sheet[key]) doneTables.add(sheet[key] as object);
    for (const key of ['rowHeaderData', 'colHeaderData'] as const)
      if ((sheet[key] as JsonRecord | undefined)?.dataTable) doneTables.add((sheet[key] as JsonRecord).dataTable!);
    // TASK 146 (table-chart/insertTable): table records keep the trial's value-less `reservedElement`
    // own key — their VALUES were pre-serialised in `worksheetToJSON`, so this pass stops at them.
    if (Array.isArray(sheet.tables))
      for (const record of sheet.tables) if (record !== null && typeof record === 'object') doneTables.add(record as object);
    // TASK 138 (`n-ctrl-page-down`): the emitted `defaultDataNode.style` records keep the style
    // serializer's value-less `name`/`fontForColumnWidth` members — the trial's records carry
    // them, so this second tree pass must not prune them either.
    for (const key of ['data', 'rowHeaderData', 'colHeaderData'] as const) {
      const style = (sheet[key] as JsonRecord | undefined)?.defaultDataNode &&
        ((sheet[key] as JsonRecord).defaultDataNode as JsonRecord).style;
      if (style !== null && typeof style === 'object') doneTables.add(style as object);
    }
  }
  // The trial omits the `sheets` section entirely when no plain worksheet exists
  // (probe .probe/api-sweep-item2b.json top-level keys).
  if (Object.keys(plainSheets).length) result.sheets = plainSheets;
  return doneTables;
}
