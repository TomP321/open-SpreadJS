export const OPEN_FLAGS: readonly (readonly [string, string])[] = [
  ['incrementalLoading', 'Incremental Loading'],
  ['lazyLoad', 'Lazy Load'],
  ['includeStyles', 'Include Styles'],
  ['includeFormulas', 'Include Formulas'],
  ['fullCalculation', 'Full Calculation'],
  ['includeUnusedStyles', 'Include Unused Styles'],
  ['incrementalCalculation', 'Incremental Calculation'],
  ['calcOnDemand', 'Calc on Demand'],
  ['dynamicReferences', 'Dynamic References'],
];

export const SAVE_FLAGS: readonly (readonly [string, string])[] = [
  ['includeStyles', 'Include Styles'],
  ['includeFormulas', 'Include Formulas'],
  ['includeUnusedNames', 'Include Unused Names'],
  ['saveAsView', 'Save as View'],
  ['includeAutoMergedCells', 'Include Auto Merged Cells'],
  ['includeCalcModelCache', 'Include Calc Model Cache'],
  ['saveR1C1Formula', 'Save the R1C1 Formula'],
  ['includeBindingSource', 'Include Binding Source'],
  ['includeEmptyRegionCells', 'Include Empty Region Cells'],
  ['includePivotCache', 'Save external source pivotCache'],
];

export const IMPORT_EXCEL_FLAGS: readonly (readonly [string, string])[] = [
  ['incrementalLoad', 'Incremental Load'],
  ['lazyLoad', 'Lazy Load'],
  ['includeStyles', 'Include Styles'],
  ['includeFormulas', 'Include Formulas'],
  ['fullCalculation', 'Full Calculation'],
  ['includeUnusedStyles', 'Include Unused Styles'],
  ['incrementalCalculation', 'Incremental Calculation'],
  ['calcOnDemand', 'Calc on Demand'],
  ['dynamicReferences', 'Dynamic References'],
  ['convertSheetTableToDataTable', 'Convert Sheet Tables To Data Tables'],
  ['frozenRowsAsColumnHeaders', 'Frozen Rows as Column Headers'],
  ['frozenColumnsAsRowHeaders', 'Frozen Columns as Row Headers'],
];

export const EXPORT_EXCEL_FLAGS: readonly (readonly [string, string])[] = [
  ['includeStyles', 'Include Styles'],
  ['includeFormulas', 'Include Formulas'],
  ['includeUnusedNames', 'Include Unused Names'],
  ['saveAsView', 'Save as View'],
  ['includeBindingSource', 'Include Binding Source'],
  ['includeEmptyRegionCells', 'Include Empty Region Cells'],
  ['includeAutoMergedCells', 'Include Auto Merged Cells'],
  ['includeLosslessEditing', 'Include Lossless Editing Content'],
  ['rowHeadersAsFrozenColumns', 'Row Headers as Frozen Columns'],
  ['columnHeadersAsFrozenRows', 'Column Headers as Frozen Rows'],
];

/** Defaults observed on the official backstage (TASK 108 black-box pass). */
export const DEFAULT_FLAGS: Record<string, Record<string, boolean>> = {
  open: {
    includeStyles: true,
    includeFormulas: true,
    includeUnusedStyles: true,
  },
  save: { includeStyles: true, includeFormulas: true },
  importExcel: {
    includeStyles: true,
    includeFormulas: true,
    includeUnusedStyles: true,
  },
  exportExcel: { includeStyles: true, includeFormulas: true },
};

/** The first flag of each group after the first: the backstage leaves a gap before it. */
export const OPEN_GROUP_STARTS = [
  'includeStyles',
  'includeUnusedStyles',
] as const;
export const SAVE_GROUP_STARTS = ['saveAsView'] as const;
export const IMPORT_EXCEL_GROUP_STARTS = [
  'includeStyles',
  'includeUnusedStyles',
  'frozenRowsAsColumnHeaders',
] as const;
export const EXPORT_EXCEL_GROUP_STARTS = [
  'saveAsView',
  'rowHeadersAsFrozenColumns',
] as const;
