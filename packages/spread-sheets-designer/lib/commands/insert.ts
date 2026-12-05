/* Insert-tab model actions: pictures, shapes, camera, form controls, text boxes,
 * sparklines and barcodes. Every command writes through the public sheet model so
 * the workbook JSON (and the paired browser specs) observe the same state as the trial. */
export type {
  ShapeGalleryEntry,
  ShapeGalleryGroup,
} from './insert/shape-gallery.ts';
export {
  shapeGalleryGroups,
  shapeGalleryIconSize,
  shapeGalleryById,
} from './insert/shape-gallery.ts';
export { formControls } from './insert/form-controls.ts';
export { sparklineGroups } from './insert/sparkline-gallery.ts';
export type { A1Range } from './insert/range.ts';
export {
  parseA1,
  toA1,
  selectionRange,
  rangeToPixels,
} from './insert/range.ts';
export { shapeRectFromDrag } from './insert/shape-geometry.ts';
export {
  addShapeFromGallery,
  addTextBox,
  addFormControl,
  addCamera,
  selectedShapes,
  deleteShapes,
} from './insert/shape-model.ts';
export { sparklineFormulas } from './insert/sparkline-formulas.ts';
export {
  COMBO_CHART_PLAN,
  chartPreviewCommands,
} from './insert/chart-presets.ts';
export {
  chartPreviewEnabled,
  chartsFeatureAvailable,
  chartCommandsEnabled,
  snapshotChartLauncherState,
  invalidateChartLauncherState,
} from './insert/chart-enabled.ts';
export { insertChartPreview } from './insert/chart-preview.ts';
export { showInsertChartDialog } from './insert/chart-dialog.ts';
export { insertComboChart } from './insert/combo-chart.ts';
export { applySeriesPlans } from './insert/series-plans.ts';
export { barcodeFormula } from './insert/barcode-formula.ts';
export { applyInsertAction } from './insert/apply-insert.ts';
