/**
 * Table style/theme value layer: the document-palette detection, theme style
 * resolution, the `TableStyle` / `TableTheme` / `TableThemes` classes and the
 * plain style helpers shared by `tables.ts` and `table-ops.ts`. Leaf module:
 * imports only primitives, serialization and the (generated) theme data table.
 * Bodies moved out of `tables.ts` unchanged.
 */
export {
  usingThemedDocument,
  resolveColor,
  resolveThemeStyle,
} from './table-style-palette.ts';
export {
  mergeStyle,
  styleFromProps,
  cloneBorder,
  objectRecord,
} from './table-style-values.ts';
export { TableStyle } from './table-style-record.ts';
export { TableTheme } from './table-theme.ts';
export { TableThemes, themeByName } from './table-themes.ts';
export { TableColumn } from './table-column.ts';
