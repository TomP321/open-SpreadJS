/**
 * Single typed entry point into the parts of the core that its public type
 * contract (`@sheetsmith/spread-sheets` d.ts) does not declare: the underscore
 * internal members the designer commands call, and a few members our own core
 * implements that the contract has not listed yet (documented per member below).
 *
 * Rules for designer code:
 * - Type workbook/sheet/style values with the aliases exported here (they come
 *   straight from the core's contract, so no structural duplication happens).
 * - Reach every non-contract member through these interfaces and helpers —
 *   never via the `any` escape hatch.
 */
export {
  designerCore,
  sheetsNamespace,
  userManager,
} from './core-internals/core.ts';
export type {
  SheetsNamespaceExtras,
  UserManagerView,
} from './core-internals/core.ts';
export type {
  Workbook,
  Worksheet,
  Style,
  Hyperlink,
  PrintInfo,
  Table,
  DataValidator,
  SheetArea,
  StorageType,
  GCRoot,
} from './core-internals/contract-types.ts';
export { extendView, recordView } from './core-internals/view-helpers.ts';
export type {
  SelectionRange,
  ClipboardSource,
} from './core-internals/selection-types.ts';
export type { SheetView } from './core-internals/sheet-view.ts';
export { internals } from './core-internals/worksheet.ts';
export type { SheetInternals } from './core-internals/worksheet.ts';
export {
  printInfoInternals,
  printInfoOf,
} from './core-internals/print-info.ts';
export type { PrintInfoInternals } from './core-internals/print-info.ts';
export { outlinesOf } from './core-internals/outline.ts';
export type { OutlineInternals } from './core-internals/outline.ts';
export { emptyTableTheme, tableInternals } from './core-internals/table.ts';
export type { TableTheme, TableInternals } from './core-internals/table.ts';
export { shapesOf } from './core-internals/shapes.ts';
export type {
  ShapeFillRecord,
  ShapeLineRecord,
  DesignerShape,
  ShapeCollectionInternals,
} from './core-internals/shapes.ts';
export {
  chartsOf,
  chartInternals,
  chartsNamespace,
} from './core-internals/charts.ts';
export type {
  ChartInternals,
  ChartCollectionInternals,
  ChartsNamespaceExtras,
} from './core-internals/charts.ts';
export { legacyCommentsOf } from './core-internals/comments.ts';
export type { CommentPosition } from './core-internals/comments.ts';
export {
  workbookInternals,
  workbookOptionsRecord,
  workbookDefaultFont,
} from './core-internals/workbook.ts';
export type { WorkbookInternals } from './core-internals/workbook.ts';
export {
  styleWriter,
  hyperlinkWriter,
  rangeWriter,
  rowFilterWriter,
} from './core-internals/writers.ts';
export type {
  StyleWriter,
  HyperlinkWriter,
  BorderRecord,
  RangeWriter,
  RowFilterWriter,
} from './core-internals/writers.ts';
export {
  conditionRulesOf,
  conditionFormatsOf,
} from './core-internals/conditional-formats.ts';
export type {
  CellValueRuleWriter,
  ConditionRuleView,
  DataBarRuleView,
  ConditionalFormatsInternals,
} from './core-internals/conditional-formats.ts';
export { pivotTablesOf, slicerWriter } from './core-internals/pivot-tables.ts';
export type {
  PivotSourceFieldView,
  PivotTableView,
  PivotTableManagerView,
  SlicerView,
  SlicerCollectionWriter,
} from './core-internals/pivot-tables.ts';
export {
  pivotInternals,
  pivotNamespace,
  pivotTableThemes,
  defaultThemeWorkbook,
} from './core-internals/pivot.ts';
export type {
  PivotInternals,
  PivotNamespaceExtras,
  PivotThemeView,
  DefaultThemeWorkbook,
} from './core-internals/pivot.ts';
export { themeColors, createStyle, newStyle } from './core-internals/styles.ts';
export { dataValidationFactory } from './core-internals/validation.ts';
export type { NumberValidatorFactory } from './core-internals/validation.ts';
export { cellTypesNamespace } from './core-internals/cell-types.ts';
export type { CellTypesRecord } from './core-internals/cell-types.ts';
export { printPreviewApiOf } from './core-internals/print-preview.ts';
export type {
  PrintPreviewPageModel,
  PrintPreviewRun,
  PrintPreviewApiView,
} from './core-internals/print-preview.ts';
