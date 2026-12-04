// Public classes and style helpers live in the `table-style.ts` leaf module
// (moved out unchanged); re-exported here so existing import paths and the
// `GC.Spread.Sheets.Tables` namespace wiring keep working.
export {
  TableColumn,
  TableStyle,
  TableTheme,
  TableThemes,
  cloneBorder,
  mergeStyle,
  objectRecord,
  resolveColor,
  resolveThemeStyle,
  styleFromProps,
  themeByName,
  usingThemedDocument,
} from './table-style.ts';

export { Table, type TableOptions } from './table-model.ts';
export { isValidTableName } from './table-name.ts';
export { CustomTableThemeManager } from './table-custom-theme-manager.ts';
export { TableManager } from './table-manager.ts';
