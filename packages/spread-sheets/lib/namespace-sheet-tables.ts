import { GC as Enums } from './generated/enums.ts';
import {
  Table,
  TableColumn,
  TableManager,
  TableStyle,
  TableTheme,
  TableThemes,
  CustomTableThemeManager,
} from './features/tables.ts';
import { HideRowFilter, RowFilterBase } from './features/filters.ts';

export function sheetTables() {
  return {
    Tables: {
      ...Enums.Spread.Sheets.Tables,
      Table,
      TableColumn,
      TableManager,
      TableStyle,
      TableTheme,
      TableThemes,
      CustomTableThemeManager,
    },
    Filter: { ...Enums.Spread.Sheets.Filter, RowFilterBase, HideRowFilter },
  };
}
