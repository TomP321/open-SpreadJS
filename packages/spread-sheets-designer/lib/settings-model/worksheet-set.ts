import type { Worksheet, SheetInternals } from '../core-internals.ts';
import type { SettingValue, WorksheetSettingOptions } from './types.ts';
import { numeric, COL_HEADER_AREA, ROW_HEADER_AREA } from './option-values.ts';

export function setWorksheetSetting(
  key: string,
  value: SettingValue,
  sheet: Worksheet,
  options: WorksheetSettingOptions,
  defaults: Record<string, unknown>,
  gridline: () => Record<string, unknown>,
  sheetInternals: SheetInternals,
): void {
  const numericValue = numeric(value, 0);
  switch (key) {
    case 'colCount':
      if (numericValue > 0) sheet.setColumnCount(numericValue);
      return;
    case 'rowCount':
      if (numericValue > 0) sheet.setRowCount(numericValue);
      return;
    case 'frozenColumnCount':
      sheet.frozenColumnCount(Math.max(0, numericValue));
      return;
    case 'frozenLeftColumn':
      sheet.frozenColumnCount(
        sheet.frozenColumnCount(),
        Math.max(0, numericValue),
      );
      return;
    case 'frozenRowCount':
      sheet.frozenRowCount(Math.max(0, numericValue));
      return;
    case 'frozenTopRow':
      sheet.frozenRowCount(sheet.frozenRowCount(), Math.max(0, numericValue));
      return;
    case 'frozenTrailingColumnCount':
      sheet.frozenTrailingColumnCount(Math.max(0, numericValue));
      return;
    case 'frozenTrailingRowCount':
      sheet.frozenTrailingRowCount(Math.max(0, numericValue));
      return;
    case 'frozenTrailingColumnStickToEdge':
      sheet.frozenTrailingColumnCount(
        sheet.frozenTrailingColumnCount(),
        !!value,
      );
      return;
    case 'frozenTrailingRowStickToEdge':
      sheet.frozenTrailingRowCount(sheet.frozenTrailingRowCount(), !!value);
      return;
    case 'selectionPolicy':
      sheet.selectionPolicy?.(numericValue);
      return;
    case 'addColumnButtonVisible':
      options.addColumnButtonOption = {
        ...(options.addColumnButtonOption ?? {}),
        visible: !!value,
      };
      return;
    case 'addRowButtonVisible':
      options.addRowButtonOption = {
        ...(options.addRowButtonOption ?? {}),
        visible: !!value,
      };
      return;
    case 'colHeaderRowCount':
      options.colHeaderRowCount = Math.max(0, numericValue);
      sheet.setRowCount(Math.max(0, numericValue), COL_HEADER_AREA);
      return;
    case 'colHeaderAutoText':
      options.colHeaderAutoText = numericValue;
      return;
    case 'colHeaderAutoTextIndex':
      options.colHeaderAutoTextIndex = numericValue;
      return;
    case 'colHeaderDefRowHeight':
      defaults.colHeaderRowHeight = Math.max(0, numericValue);
      return;
    case 'rowHeaderColCount':
      options.rowHeaderColCount = Math.max(0, numericValue);
      sheet.setColumnCount(Math.max(0, numericValue), ROW_HEADER_AREA);
      return;
    case 'rowHeaderAutoText':
      options.rowHeaderAutoText = numericValue;
      return;
    case 'rowHeaderAutoTextIndex':
      options.rowHeaderAutoTextIndex = numericValue;
      return;
    case 'rowHeaderDefColWidth':
      defaults.rowHeaderColWidth = Math.max(0, numericValue);
      return;
    case 'showHorizontalGridline':
    case 'showVerticalGridline':
    case 'gridlineColor': {
      const name = key === 'gridlineColor' ? 'color' : key;
      gridline()[name] = key === 'gridlineColor' ? String(value) : !!value;
      return;
    }
    case 'sheetTabColor':
      // The core stores `null` here (contract types the option `string`); keep the exact value the settings model wrote before.
      options.sheetTabColor = value ? String(value) : null;
      if (typeof sheetInternals.tabColor === 'function')
        sheetInternals.tabColor(value ? String(value) : null);
      return;
    case 'sheetTabStateStyles':
      return;
    default:
      options[key] = value;
      return;
  }
}
