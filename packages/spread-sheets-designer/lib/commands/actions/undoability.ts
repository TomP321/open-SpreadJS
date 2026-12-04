const nonUndoable = new Set([
  'undo', 'redo', 'copy', 'cut', 'formatPainter', 'find', 'replace', 'goto', 'gotoSpecial',
  'formatMore', 'moreBorder', 'conditionFormat', 'formatTable2', 'cellStyles', 'editingFind',
  'editingSortFilter', 'ribbonNumberFormat', 'orientationList', 'formatCellAlignment',
  // TASK 157 item 8 (`.probe/t157/k34-undo-labels.mjs`): the trial DOES record the Border main
  // button and Merge & Center in the undo stack (`Designer.setBorder`, `Designer.mergeCenter`),
  // so these two run through the Designer's undo bridge instead of the raw apply path.
  'cellsInsert', 'cellsDelete', 'cellsFormat', 'editingAutoSum', 'editingFillDown',
  'clear', 'conditionFormatNewRule', 'conditionFormatManageRule', 'moreDataBarRules',
  'moreColorScaleRules', 'moreIconSetRules', 'newTableStyle', 'clearTableStyle', 'newCellStyle',
  'manageCellState', 'insertCells', 'deleteCells', 'goto', 'replace', 'findCommand', 'replaceCommand',
  'setFilter', 'clearFilter', 'reapplyFilter', 'customSortEditing',
  // Menu-only parents (TASK 75): no model change, hence no undo entry — like the trial.
  'dataBar', 'colorScalesList', 'colorScalesList2', 'iconSetList', 'clearRules', 'highlightCellsRules',
  'topBottomRules', 'namedCellTemplates', 'cellEditors', 'cellType', 'cellDropdowns', 'undoList', 'redoList',
  'formulaFinancial', 'logicalFormula', 'formulaText', 'formulaDateTime', 'formulaLookupReference',
  'formulaMathTrig', 'formulaStatistical', 'formulaEngineering', 'formulaInformation', 'formulaDatabase',
  'formulaWeb', 'moreFunctions', 'gradientFill', 'solidFill', 'directional', 'shapes', 'indicators', 'ratings',
  'whatIfAnalysis', 'group', 'ungroup', 'dataValidation', 'viewportFreezePanes', 'calculationOptionsPanel',
  'sparklineGallery', 'orientationList', 'insertPicture', 'insertShape', 'insertFormControlShape',
  'focusCellColor',
]);

export function isUndoableAction(name: string): boolean {
  return !nonUndoable.has(name) && !name.startsWith('menu:');
}
