import type { Worksheet, SheetInternals } from '../core-internals.ts';
import type { SettingValue, WorksheetSettingOptions } from './types.ts';
import {
  numeric,
  scalar,
  COL_HEADER_AREA,
  ROW_HEADER_AREA,
} from './option-values.ts';

export function getWorksheetSetting(
  key: string,
  sheet: Worksheet,
  options: WorksheetSettingOptions,
  defaults: Record<string, unknown>,
  gridline: () => Record<string, unknown>,
  anchor: (axis: 'column' | 'row') => number,
  stick: (axis: 'column' | 'row') => boolean,
  sheetInternals: SheetInternals,
): SettingValue {
  switch (key) {
    case 'colCount':
      return sheet.getColumnCount();
    case 'rowCount':
      return sheet.getRowCount();
    case 'frozenColumnCount':
      return sheet.frozenColumnCount();
    case 'frozenRowCount':
      return sheet.frozenRowCount();
    case 'frozenLeftColumn':
      return anchor('column');
    case 'frozenTopRow':
      return anchor('row');
    case 'frozenTrailingColumnCount':
      return sheet.frozenTrailingColumnCount();
    case 'frozenTrailingRowCount':
      return sheet.frozenTrailingRowCount();
    case 'frozenTrailingColumnStickToEdge':
      return stick('column');
    case 'frozenTrailingRowStickToEdge':
      return stick('row');
    case 'selectionPolicy':
      return numeric(sheet.selectionPolicy?.(), 2);
    case 'addColumnButtonVisible':
      return options.addColumnButtonOption?.visible === true;
    case 'addRowButtonVisible':
      return options.addRowButtonOption?.visible === true;
    case 'colHeaderRowCount':
      return numeric(
        sheet.getRowCount?.(COL_HEADER_AREA) ?? options.colHeaderRowCount,
        1,
      );
    case 'colHeaderAutoText':
      return numeric(options.colHeaderAutoText, 2);
    case 'colHeaderAutoTextIndex':
      return numeric(options.colHeaderAutoTextIndex, -1);
    case 'colHeaderDefRowHeight':
      return Math.round(numeric(defaults.colHeaderRowHeight, 20));
    case 'rowHeaderColCount':
      return numeric(
        sheet.getColumnCount?.(ROW_HEADER_AREA) ?? options.rowHeaderColCount,
        1,
      );
    case 'rowHeaderAutoText':
      return numeric(options.rowHeaderAutoText, 1);
    case 'rowHeaderAutoTextIndex':
      return numeric(options.rowHeaderAutoTextIndex, -1);
    case 'rowHeaderDefColWidth':
      return Math.round(numeric(defaults.rowHeaderColWidth, 40));
    case 'showHorizontalGridline':
      return gridline().showHorizontalGridline !== false;
    case 'showVerticalGridline':
      return gridline().showVerticalGridline !== false;
    case 'gridlineColor':
      return String(gridline().color ?? 'rgb(212, 212, 212)');
    case 'sheetTabColor':
      return String(options.sheetTabColor ?? sheetInternals.tabColor?.() ?? '');
    case 'sheetTabStateStyles':
      return '';
    default:
      return scalar(options[key]);
  }
}
