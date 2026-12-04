/**
 * Behaviour, enablement and control state of the contextual ribbon tabs
 * (TASK 74): Table Design, Chart Design, Sparkline (cell + formula variants)
 * and the Shape Format commands the re-grouped tab adds.
 *
 * The trial drives these tabs from the current selection: `TableSelected`
 * (active cell inside a table), `CanFormatChart` (a chart is selected),
 * `SparklineSelected` (the active cell holds a sparkline) and
 * `FormulaSparklineSelected` (the active cell holds a sparkline formula).
 * The same rules decide here whether the tab exists, and every command acts on
 * the workbook through the public core API (tables, charts, sparklines, shapes).
 */
export { activeTable } from './contextual-actions/table-selection.ts';
export { hasActiveTable } from './contextual-actions/table-selection.ts';
export { isDataTable } from './contextual-actions/table-binding.ts';
export { isBoundTable } from './contextual-actions/table-binding.ts';
export { selectedCharts } from './contextual-actions/chart-selection.ts';
export { hasSelectedChart } from './contextual-actions/chart-selection.ts';
export { activeSparkline } from './contextual-actions/spark-selection.ts';
export { hasActiveSparkline } from './contextual-actions/spark-selection.ts';
export { activeFormulaSparkline } from './contextual-actions/spark-selection.ts';
export { hasActiveFormulaSparkline } from './contextual-actions/spark-selection.ts';
export { hasSelectedObject } from './contextual-actions/chart-selection.ts';
export { tableFlag } from './contextual-actions/table-flags.ts';
export { setTableFlag } from './contextual-actions/table-flags.ts';
export { showResizeTableDialog } from './contextual-actions/table-resize.ts';
export type { ChartLayoutPatch } from './contextual-actions/chart-presets.ts';
export type { ChartLayoutPreset } from './contextual-actions/chart-presets.ts';
export { quickLayoutPresets } from './contextual-actions/chart-presets.ts';
export { chartStylePresets } from './contextual-actions/chart-presets.ts';
export { chartColorPalettes } from './contextual-actions/chart-palettes.ts';
export { paletteStripColors } from './contextual-actions/chart-palettes.ts';
export { sparklineWeightItems } from './contextual-actions/spark-weight.ts';
export { weightDisplayText } from './contextual-actions/spark-weight.ts';
export { weightPoints } from './contextual-actions/spark-weight.ts';
export { isContextualCommand } from './contextual-actions/execute.ts';
export { executeContextualCommand } from './contextual-actions/execute.ts';
export { chartTitleRemoved } from './contextual-actions/chart-model.ts';
export { sparkColorPicks } from './contextual-actions/spark-settings.ts';
export { contextualCommandEnabled } from './contextual-actions/command-state.ts';
export { contextualCommandState } from './contextual-actions/command-state.ts';
