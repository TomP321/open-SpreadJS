/* TASK 75 r3: trial command names that just re-enter an existing canonical command
 * (paste-variant / dialog aliases). */
export const COMMAND_ALIASES: Record<string, string> = {
  contextMenuCopy: 'copy',
  contextMenuCut: 'cut',
  designerPasteAll: 'pasteAll',
  designerPasteFormatting: 'pasteFormatting',
  designerPasteValues: 'pasteValues',
  link: 'insertHyperLink',
  editHyperlink: 'insertHyperLink',
  // TASK 75 r5 sweep (`missing-ours`): the trial's big Paste button is named `paste` and re-enters
  // the same paste-all code as `pasteAll`.
  paste: 'pasteAll',
};
/* TASK 75 r3 probe: the trial registers these names but without an `execute` — the
 * context-menu actions call internal code instead. A bare `getCommand(name).execute()`
 * is impossible there and must not change the model on our side either. */
export const INERT_COMMAND_NAMES = new Set([
  'contextMenuPaste',
  'insertCopiedCells',
  'insertCutCells',
  'sort',
  'gc.spread.contextMenu.insertRows',
  'gc.spread.contextMenu.deleteRows',
  'gc.spread.contextMenu.insertColumns',
  'gc.spread.contextMenu.deleteColumns',
  'gc.spread.contextMenu.hideRows',
  'gc.spread.contextMenu.unhideRows',
  'gc.spread.contextMenu.hideColumns',
  'gc.spread.contextMenu.unhideColumns',
  'gc.spread.contextMenu.clearContents',
  'gc.spread.contextMenu.insertSheet',
  'gc.spread.contextMenu.deleteSheet',
  'gc.spread.contextMenu.hideSheet',
  'gc.spread.contextMenu.filter',
  'gc.spread.contextMenu.insertComment',
  'gc.spread.contextMenu.deleteComment',
  'gc.spread.contextMenu.toggleComment',
  /* TASK 75 r5 probe (.probe/t75r5/p9.json): the trial registers these Pivot-tab names as
   * dropdown/group hosts with NO `execute` at all — clicking them cannot run anything, so a
   * bare execute must stay inert here too instead of throwing NotImplemented. */
  'pivotTableGrandTotals',
  'pivotTableSubtotals',
  'pivotTableReportLayout',
  'pivotTableBlankRows',
  'pivotTableClearList',
  'pivotTableFieldsItemsSets',
  /* Same probe: every one of these ribbon parents (gallery split buttons, the Cells / Editing /
   * styles dropdowns, the Page Layout text toggles and the Scale-to-Fit labels) is registered by
   * the trial WITHOUT an `execute` — the real work is done by their children (`mergeCenterButton`,
   * `columnClusteredChart`, `marginNormal`, …). Ours routes the children already. */
  'cellStyles',
  'cellsDelete',
  'cellsFormat',
  'cellsInsert',
  'columnOrBarChartPreview',
  'comboChartPreview',
  'funnelOrStockChartPreview',
  'lineOrAreaChartPreview',
  'pieOrDoughnutChartPreview',
  'scatterOrBubbleChartPreview',
  'treeMapOrSunburstChartPreview',
  'conditionFormat',
  'formatTable2',
  'pageLayoutGridLineSeparator',
  'pageLayoutGridlinesText',
  'pageLayoutHeadingsText',
  'scaleToFitHeightText',
  'scaleToFitScaleText',
  'scaleToFitWidthText',
  /* TASK 135 battery supersedes the old TASK 75 p9 note: the official `mergeCenter`
   * bare execute DOES merge + centre (wb spans gain the 5x3 span, style hAlign centred,
   * postState.checked flips true). Removed from the inert set; applyBuiltin routes it
   * to mergeCenter(d, 'center'). */
  /* TASK 77 probe (.probe/t77/run/t77-pivot-probe3.json): the trial's `pivotTableStyleListContent`
   * has an `execute`, but a bare call changes nothing and opens nothing — the PivotTable Styles
   * gallery is rendered by the dropdown host (`tabSpecs.pivotTableStyleListContent`), so a bare
   * execute stays inert here too. */
  'pivotTableStyleListContent',
]);
