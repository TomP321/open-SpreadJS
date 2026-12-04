import type { Worksheet } from '../worksheet.ts';
import { type JsonRecord } from '../serialization.ts';
import { clone } from '../primitives.ts';

export function sheetHeaderToJSON(sheet: Worksheet): JsonRecord {
    const result: JsonRecord = {
      ...clone(sheet.extraJSON),
      name: sheet.sheetName,
      isSelected: sheet.settings.isSelected ?? (!sheet.parent || sheet.parent.getActiveSheet() === sheet),
      visible: sheet.settings.visible,
      theme: sheet.settings.theme ?? 'Office',
    };
    const put = (key: string, value: unknown, defaultValue: unknown) => {
      if (JSON.stringify(value) !== JSON.stringify(defaultValue)) result[key] = value;
    };
    put('rowCount', sheet.rows.count, 200);
    put('columnCount', sheet.cols.count, 20);
    put('rowHeaderColCount', sheet.headerCols.count, 1);
    put('colHeaderRowCount', sheet.headerRows.count, 1);
    // TASK 149 (ex/sort-headersel full-*-ok, official): a cleared active cell (`setActiveRow(-1)`)
    // serializes like the trial — the key is omitted, not written as -1.
    put('activeRow', sheet.activeRow >= 0 ? sheet.activeRow : 0, 0);
    put('activeCol', sheet.activeCol >= 0 ? sheet.activeCol : 0, 0);
    for (const key of [
      'zoomFactor',
      'frozenRowCount',
      'frozenColCount',
      'frozenTrailingRowCount',
      'frozenTrailingColCount',
      'showRowOutline',
      'showColumnOutline',
    ]) {
      const setting = sheet.settings[key];
      let defaultValue: number | boolean = 0;
      if (key === 'zoomFactor') defaultValue = 1;
      else if (key.startsWith('show')) defaultValue = true;
      put(key, setting, defaultValue);
    }
    // Stick-to-edge is the second argument of the public frozen-trailing setters.
    // Like the trial, it is only serialised once it differs from the default `true`.
    put('frozenTrailingRowStickToEdge', sheet.settings.frozenTrailingRowStickToEdge ?? true, true);
    put('frozenTrailingColumnStickToEdge', sheet.settings.frozenTrailingColumnStickToEdge ?? true, true);
    return result;
}
