import type { GC as Core } from '@mescius/spread-sheets';
import type { Worksheet, SheetInternals } from '../core-internals.ts';
import type { SettingValue } from './types.ts';
import { numeric, COL_HEADER_AREA, ROW_HEADER_AREA } from './option-values.ts';

export function setWorksheetSetting(
  key: string,
  value: SettingValue,
  sheet: Worksheet,
  options: Record<string, unknown>,
  defaults: Record<string, unknown>,
  gridline: () => Record<string, unknown>,
  si: SheetInternals,
): void {
  const num = numeric(value, 0);
  switch (key) {
    case 'colCount': if (num > 0) sheet.setColumnCount(num); return;
    case 'rowCount': if (num > 0) sheet.setRowCount(num); return;
    case 'frozenColumnCount': sheet.frozenColumnCount(Math.max(0, num)); return;
    case 'frozenLeftColumn': sheet.frozenColumnCount(sheet.frozenColumnCount(), Math.max(0, num)); return;
    case 'frozenRowCount': sheet.frozenRowCount(Math.max(0, num)); return;
    case 'frozenTopRow': sheet.frozenRowCount(sheet.frozenRowCount(), Math.max(0, num)); return;
    case 'frozenTrailingColumnCount': sheet.frozenTrailingColumnCount(Math.max(0, num)); return;
    case 'frozenTrailingRowCount': sheet.frozenTrailingRowCount(Math.max(0, num)); return;
    case 'frozenTrailingColumnStickToEdge':
      sheet.frozenTrailingColumnCount(sheet.frozenTrailingColumnCount(), !!value);
      return;
    case 'frozenTrailingRowStickToEdge':
      sheet.frozenTrailingRowCount(sheet.frozenTrailingRowCount(), !!value);
      return;
    case 'selectionPolicy': sheet.selectionPolicy?.(num as Core.Spread.Sheets.SelectionPolicy); return;
    case 'addColumnButtonVisible': options.addColumnButtonOption = { ...((options.addColumnButtonOption ?? {}) as Record<string, unknown>), visible: !!value }; return;
    case 'addRowButtonVisible': options.addRowButtonOption = { ...((options.addRowButtonOption ?? {}) as Record<string, unknown>), visible: !!value }; return;
    case 'colHeaderRowCount':
      options.colHeaderRowCount = Math.max(0, num);
      sheet.setRowCount(Math.max(0, num), COL_HEADER_AREA);
      return;
    case 'colHeaderAutoText': options.colHeaderAutoText = num; return;
    case 'colHeaderAutoTextIndex': options.colHeaderAutoTextIndex = num; return;
    case 'colHeaderDefRowHeight': defaults.colHeaderRowHeight = Math.max(0, num); return;
    case 'rowHeaderColCount':
      options.rowHeaderColCount = Math.max(0, num);
      sheet.setColumnCount(Math.max(0, num), ROW_HEADER_AREA);
      return;
    case 'rowHeaderAutoText': options.rowHeaderAutoText = num; return;
    case 'rowHeaderAutoTextIndex': options.rowHeaderAutoTextIndex = num; return;
    case 'rowHeaderDefColWidth': defaults.rowHeaderColWidth = Math.max(0, num); return;
    case 'showHorizontalGridline': case 'showVerticalGridline': case 'gridlineColor': {
      const name = key === 'gridlineColor' ? 'color' : key;
      gridline()[name] = key === 'gridlineColor' ? String(value) : !!value;
      return;
    }
    case 'sheetTabColor':
      // The core stores `null` here (contract types the option `string`); keep the exact value the settings model wrote before.
      (options as Record<string, unknown>).sheetTabColor = value ? String(value) : null;
      if (typeof si.tabColor === 'function') si.tabColor(value ? String(value) : null);
      return;
    case 'sheetTabStateStyles': return;
    default: options[key] = value; return;
  }
}
