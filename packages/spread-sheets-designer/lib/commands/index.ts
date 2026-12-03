import type { ICommand } from "../types.ts";
/* TASK 109: import these straight from style-actions: actions.ts now imports app-helpers
 * (it opens the chart gallery), app-helpers imports config, config imports this module —
 * going through actions.ts puts a re-export in the middle of that cycle and the bindings
 * are not initialized yet when the specs below evaluate. */
import { fontFamilies, fontSizes } from "./style-actions.ts";
import {
  moreFunctionCategories,
  ribbonFunctions,
} from "../function-library.ts";
import { pivotCommandSpecs } from "../pivot-ribbon.ts";
import {
  contextualCommandSpecs,
  shapeDesignCommandSpecs,
} from "../contextual-ribbon.ts";

const r = (key: string): string => `\${res.ribbon.home.${key}}`;
/* The trial's Home-tab group-indicator enablement expression (TASK 152, measured `enableContext`
 * of indicatorAlignment / indicatorFonts / indicatorNumbers — all three are the Format Cells
 * launcher, so they share one context). */
const FC_INDICATOR_ENABLE =
  "AllowFormatCells && !DisableHomeButton && !ChartSelected && !ShapeSelected && !FloatingObjectSelected && !pictureSelected && !SlicerSelected && !SelectedOrEditComments";
const rcT = (key: string): string => `\${res.ribbon.commandTexts.` + key + `}`;
const rc = (key: string): string => `\${res.ribbon.commands.${key}}`;
/* Page Layout scale-to-fit combo entries: translated display, English payload values. */
const FIT_PAGE_OPTIONS = [
  { key: "automatic", value: "Automatic" },
  { key: "page1", value: "1 page" },
  ...[2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({
    key: `pages${n}`,
    value: `${n} pages`,
  })),
];

interface Spec extends Omit<ICommand, "commandName"> {
  textKey?: string;
  titleKey?: string;
}

const specs: Record<string, Spec> = {
  undo: {
    title: rc("undo"),
    iconClass: "gc-accessbar-undo",
    direction: "vertical",
  },
  redo: { title: rc("redo"), iconClass: "gc-accessbar-redo" },
  /* The trial labels its Undo/Redo list containers with the raw command key in every language
   * (aria-label/title = 'undoList'/'redoList') — keep the literals for parity (shell.spec). */
  undoList: { title: "undoList", type: "dropdown" },
  redoList: { title: "redoList", type: "dropdown" },
  PasteGroup: { title: rc("PasteGroup") },
  PasteValueGroup: { title: rc("PasteValueGroup") },
  OtherPasteGroup: { title: rc("OtherPasteGroup") },
  pasteAll: {
    title: r("pasteAll"),
    text: r("paste"),
    iconClass: "ribbon-button-paste",
    bigButton: true,
    dropdownMaxWidth: 175,
  },
  /* The trial's other name of the same big Paste button (TASK 75 r5 sweep: `missing-ours`). */
  paste: {
    title: r("pasteAll"),
    text: r("paste"),
    iconClass: "ribbon-button-paste",
    bigButton: true,
    direction: "vertical",
  },
  pasteFormulas: {
    title: r("pasteFormulas"),
    text: r("pasteFormulas"),
    iconClass: "ribbon-button-paste-formula",
  },
  /* The trial's right-click "Paste Formula" command name (TASK 75 r5 sweep: our executor already
   * accepted `pasteFormula`, only the registry entry was missing, so `getCommand` said undefined). */
  pasteFormula: {
    title: rc("pasteFormula"),
    text: rc("pasteFormula"),
    iconClass: "ribbon-button-paste-formula",
  },
  pasteFormulasAndFormatting: {
    title: r("pasteFormulasAndFormatting"),
    text: r("pasteFormulasAndFormatting"),
    iconClass: "ribbon-button-paste-formula-formatting",
  },
  pasteFormulaAndNumberFormat: {
    title: rc("pasteFormulaAndNumberFormat"),
    iconClass: "ribbon-button-paste-formula-numberFormat",
  },
  pasteKeepSourceFormatting: {
    title: rc("pasteKeepSourceFormatting"),
    iconClass: "ribbon-button-paste-source-format",
  },
  pasteNoBorders: {
    title: rc("pasteNoBorders"),
    iconClass: "ribbon-button-paste-noBorders",
  },
  pasteColumnWidth: {
    title: rc("pasteColumnWidth"),
    iconClass: "ribbon-button-paste-column-width",
  },
  pasteTranspose: {
    title: rc("pasteTranspose"),
    iconClass: "ribbon-button-paste-transpose",
  },
  pasteValues: {
    title: r("pasteValues"),
    text: r("pasteValues"),
    iconClass: "ribbon-button-paste-values",
  },
  pasteValuesAndFormatting: {
    title: r("pasteValuesAndFormatting"),
    text: r("pasteValuesAndFormatting"),
    iconClass: "ribbon-button-paste-value-formatting",
  },
  pasteValueAndNumberFormat: {
    title: rc("pasteValueAndNumberFormat"),
    iconClass: "ribbon-button-paste-value-numberFormat",
  },
  pasteValueAndSourceFormat: {
    title: rc("pasteValueAndSourceFormat"),
    iconClass: "ribbon-button-paste-values-source-format",
  },
  pasteFormatting: {
    title: r("pasteFormatting"),
    text: r("pasteFormatting"),
    iconClass: "ribbon-button-formatting",
  },
  pasteLink: { title: rc("pasteLink"), iconClass: "ribbon-button-paste-link" },
  pasteLinkedPicture: {
    title: rc("pasteLinkedPicture"),
    iconClass: "ribbon-button-paste-linked-picture",
  },
  openPasteSpecialDialog: { title: rc("openPasteSpecialDialog") },
  cut: { title: r("cut"), iconClass: "ribbon-button-cut" },
  copy: { title: r("copy"), iconClass: "ribbon-button-copy" },
  formatPainter: {
    title: r("formatPainter"),
    iconClass: "ribbon-button-formatPainter",
    type: "dbclickCheckbox",
  },
  fontFamily: {
    title: r("fontFamily"),
    type: "comboBox",
    comboWidth: 100,
    dropdownList: fontFamilies.map((f) => ({ text: f, value: f })),
  },
  fontSize: {
    title: r("fontSize"),
    type: "editableSelect",
    dropdownList: fontSizes.map((s) => ({ text: String(s), value: s })),
  },
  increaseFontsize: {
    title: r("increaseFontSize"),
    iconClass: "ribbon-button-increaseFontSize",
  },
  decreaseFontsize: {
    title: r("decreaseFontSize"),
    iconClass: "ribbon-button-decreaseFontSize",
  },
  fontWeight: {
    title: r("bold"),
    type: "checkbox",
    iconClass: "ribbon-button-bold",
  },
  fontItalic: {
    title: r("italic"),
    type: "checkbox",
    iconClass: "ribbon-button-italic",
  },
  fontUnderline: {
    title: r("underline"),
    type: "checkbox",
    iconClass: "ribbon-button-underline",
  },
  fontDoubleUnderline: {
    title: r("doubleUnderline"),
    type: "checkbox",
    iconClass: "ribbon-button-double-underline",
  },
  border: { title: r("border"), iconClass: "ribbon-button-border" },
  bottomBorder: {
    title: r("bottomBorder"),
    iconClass: "ribbon-control-dropdown-bottomborder",
  },
  topBorder: {
    title: r("topBorder"),
    iconClass: "ribbon-control-dropdown-topborder",
  },
  leftBorder: {
    title: r("leftBorder"),
    iconClass: "ribbon-control-dropdown-leftborder",
  },
  rightBorder: {
    title: r("rightBorder"),
    iconClass: "ribbon-control-dropdown-rightborder",
  },
  noBorder: {
    title: r("noBorder"),
    iconClass: "ribbon-control-dropdown-noborder",
  },
  allBorder: {
    title: r("allBorder"),
    iconClass: "ribbon-control-dropdown-allborder",
  },
  outsideBorder: {
    title: r("outsideBorder"),
    iconClass: "ribbon-control-dropdown-outsideborder",
  },
  thickBoxBorder: {
    title: r("thickBoxBorder"),
    iconClass: "ribbon-control-dropdown-thickboxborder",
  },
  bottomDoubleBorder: {
    title: r("bottomDoubleBorder"),
    iconClass: "ribbon-control-dropdown-bottomdoubleborder",
  },
  thickBottomBorder: {
    title: r("thickBottomBorder"),
    iconClass: "ribbon-control-dropdown-thickbottomborder",
  },
  topBottomBorder: {
    title: r("topBottomBorder"),
    iconClass: "ribbon-control-dropdown-topbottomborder",
  },
  topThickBottomBorder: {
    title: r("topThickBottomBorder"),
    iconClass: "ribbon-control-dropdown-topthickbottomborder",
  },
  topDoubleBottomBorder: {
    title: r("topDoubleBottomBorder"),
    iconClass: "ribbon-control-dropdown-topdoublebottomborder",
  },
  moreBorder: {
    title: r("moreBorders"),
    iconClass: "ribbon-control-dropdown-moreborder",
  },
  backColor: {
    title: r("backColor"),
    type: "colorPicker",
    iconClass: "back-color-icon",
  },
  foreColor: {
    title: r("fontColor"),
    type: "colorPicker",
    iconClass: "fore-color-icon",
  },
  topAlign: {
    title: r("topAlign"),
    type: "checkbox",
    iconClass: "ribbon-button-topalign",
  },
  middleAlign: {
    title: r("middleAlign"),
    type: "checkbox",
    iconClass: "ribbon-button-middlealign",
  },
  bottomAlign: {
    title: r("bottomAlign"),
    type: "checkbox",
    iconClass: "ribbon-button-bottomalign",
  },
  orientationList: {
    title: r("orientation"),
    type: "dropdown",
    iconClass: "ribbon-button-orientation",
  },
  angleCounterclockwise: {
    title: r("angleCounterclockwise"),
    iconClass: "ribbon-button-orientation",
  },
  angleClockwise: {
    title: r("angleClockwise"),
    iconClass: "ribbon-button-orientation",
  },
  verticalText: { title: r("verticalText") },
  rotateTextUp: { title: r("rotateTextUp") },
  rotateTextDown: { title: r("rotateTextDown") },
  formatCellAlignment: { title: r("formatCellAlignment") },
  leftAlign: {
    title: r("leftAlign"),
    type: "checkbox",
    iconClass: "ribbon-button-leftalign",
  },
  centerAlign: {
    title: r("centerAlign"),
    type: "checkbox",
    iconClass: "ribbon-button-centeralign",
  },
  rightAlign: {
    title: r("rightAlign"),
    type: "checkbox",
    iconClass: "ribbon-button-rightalign",
  },
  decreaseIndent: {
    title: r("decreaseIndent"),
    iconClass: "ribbon-button-decreaseindent",
  },
  increaseIndent: {
    title: r("increaseIndent"),
    iconClass: "ribbon-button-increaseindent",
  },
  wrapText: {
    title: r("wrapText"),
    text: r("wrapText"),
    type: "checkbox",
    iconClass: "ribbon-button-wraptext",
  },
  mergeCenter: {
    title: r("mergeCenter"),
    text: r("mergeCenter"),
    type: "RibbonList",
    iconClass: "ribbon-button-mergecenter",
  },
  mergeCenterButton: {
    title: r("mergeCenter"),
    iconClass: "ribbon-button-mergecenter",
  },
  mergeAcross: {
    title: r("mergeAcross"),
    iconClass: "ribbon-control-dropdown-mergeacross",
  },
  mergeCells: {
    title: r("mergeCells"),
    iconClass: "ribbon-control-dropdown-mergecells",
  },
  unMergeCells: {
    title: r("unMergeCells"),
    iconClass: "ribbon-control-dropdown-unmergecells",
  },
  ribbonNumberFormat: {
    title: r("numberFormat"),
    text: r("general"),
    type: "comboBox",
    comboWidth: 115,
  },
  formatGeneral: { title: r("general"), text: r("general") },
  numberFormat: { title: r("number"), text: r("number") },
  currencyFormat: { title: r("currency"), text: r("currency") },
  accountingFormat: { title: r("accounting"), text: r("accounting") },
  shortDateFormat: { title: r("shortDate"), text: r("shortDate") },
  longDateformat: { title: r("longDate"), text: r("longDate") },
  timeFormat: { title: r("time"), text: r("time") },
  percentageFormat: { title: r("percentage"), text: r("percentage") },
  fractionFormat: { title: r("fraction"), text: r("fraction") },
  scientificFormat: { title: r("scientific"), text: r("scientific") },
  textFormat: { title: r("text"), text: r("text") },
  formatMore: { title: r("moreNumberFormat"), text: r("moreNumberFormat") },
  formatCells: { title: rc("formatCells"), text: rc("formatCells") },
  formatPercentage: {
    title: r("percentStyle"),
    iconClass: "ribbon-button-percentstyle",
  },
  formatComma: {
    title: r("commaStyle"),
    iconClass: "ribbon-button-commastyle",
  },
  increaseDecimal: {
    title: r("increaseDecimal"),
    iconClass: "ribbon-button-increasedecimal",
  },
  decreaseDecimal: {
    title: r("decreaseDecimal"),
    iconClass: "ribbon-button-decreasedecimal",
  },
  conditionFormat: {
    title: r("conditionFormat"),
    text: r("conditionFormat"),
    iconClass: "ribbon-button-conditionalformat",
    bigButton: true,
  },
  highlightCellsRules: {
    title: r("highlightCellsRules"),
    iconClass: "ribbon-button-highlightcellsrules",
  },
  highlightCellsRulesGreaterThan: {
    title: r("highlightCellsRulesGreaterThan"),
    text: r("highlightCellsRulesGreaterThan"),
    iconClass: "ribbon-button-hcr-greater",
  },
  highlightCellsRulesLessThan: {
    title: r("highlightCellsRulesLessThan"),
    text: r("highlightCellsRulesLessThan"),
    iconClass: "ribbon-button-hcr-less",
  },
  highlightCellsRulesBetween: {
    title: r("highlightCellsRulesBetween"),
    text: r("highlightCellsRulesBetween"),
    iconClass: "ribbon-button-hcr-between",
  },
  highlightCellsRulesEqualTo: {
    title: r("highlightCellsRulesEqualTo"),
    text: r("highlightCellsRulesEqualTo"),
    iconClass: "ribbon-button-hcr-equal",
  },
  highlightCellsRulesContains: {
    title: r("highlightCellsRulesContains"),
    text: r("highlightCellsRulesContains"),
    iconClass: "ribbon-button-hcr-text",
  },
  highlightCellsRulesDateOccurring: {
    title: r("highlightCellsRulesDateOccurring"),
    text: r("highlightCellsRulesDateOccurring"),
    iconClass: "ribbon-button-hcr-date",
  },
  highlightCellsRulesDuplicateValues: {
    title: r("highlightCellsRulesDuplicateValues"),
    text: r("highlightCellsRulesDuplicateValues"),
    iconClass: "ribbon-button-hcr-duplicate",
  },
  highlightCellsMoreRules: {
    title: r("highlightCellsMoreRules"),
    text: r("highlightCellsMoreRules"),
  },
  topBottomRules: {
    title: r("topBottomRules"),
    iconClass: "ribbon-button-topbottomrules",
  },
  topBottomRulesTop10: {
    title: r("topBottomRulesTop10"),
    text: r("topBottomRulesTop10"),
    iconClass: "ribbon-button-tbr-top10",
  },
  topBottomRulesTop10Percent: {
    title: r("topBottomRulesTop10Percent"),
    text: r("topBottomRulesTop10Percent"),
    iconClass: "ribbon-button-tbr-top10percent",
  },
  topBottomRulesBottom10: {
    title: r("topBottomRulesBottom10"),
    text: r("topBottomRulesBottom10"),
    iconClass: "ribbon-button-tbr-bottom10",
  },
  topBottomRulesBottom10Percent: {
    title: r("topBottomRulesBottom10Percent"),
    text: r("topBottomRulesBottom10Percent"),
    iconClass: "ribbon-button-tbr-bottom10percent",
  },
  topBottomRulesAboveAverage: {
    title: r("topBottomRulesAboveAverage"),
    text: r("topBottomRulesAboveAverage"),
    iconClass: "ribbon-button-tbr-aboveaverage",
  },
  topBottomRulesBelowAverage: {
    title: r("topBottomRulesBelowAverage"),
    text: r("topBottomRulesBelowAverage"),
    iconClass: "ribbon-button-tbr-belowaverage",
  },
  topBottomRulesMoreRules: {
    title: r("topBottomRulesMoreRules"),
    text: r("topBottomRulesMoreRules"),
  },
  dataBar: { title: r("dataBars"), iconClass: "ribbon-button-databars" },
  gradientFill: { title: r("gradientFill") },
  solidFill: { title: r("solidFill") },
  gradientFillBlueDataBar: { title: rc("gradientFillBlueDataBar") },
  gradientFillGreenDataBar: { title: rc("gradientFillGreenDataBar") },
  gradientFillRedDataBar: { title: rc("gradientFillRedDataBar") },
  gradientFillOrangeDataBar: { title: rc("gradientFillOrangeDataBar") },
  gradientFillLightBlueDataBar: { title: rc("gradientFillLightBlueDataBar") },
  gradientFillPurpleDataBar: { title: rc("gradientFillPurpleDataBar") },
  solidFillBlueDataBar: { title: rc("solidFillBlueDataBar") },
  solidFillGreenDataBar: { title: rc("solidFillGreenDataBar") },
  solidFillRedDataBar: { title: rc("solidFillRedDataBar") },
  solidFillOrangeDataBar: { title: rc("solidFillOrangeDataBar") },
  solidFillLightBlueDataBar: { title: rc("solidFillLightBlueDataBar") },
  solidFillPurpleDataBar: { title: rc("solidFillPurpleDataBar") },
  moreDataBarRules: { title: r("moreDataBarRules") },
  colorScalesList: {
    title: r("colorScales"),
    iconClass: "ribbon-button-colorscales",
  },
  colorScalesList2: { title: r("colorScalesList2") },
  colorScaleGyr: { title: rc("colorScaleGyr") },
  colorScaleRyg: { title: rc("colorScaleRyg") },
  colorScaleGwr: { title: rc("colorScaleGwr") },
  colorScaleRwg: { title: rc("colorScaleRwg") },
  colorScaleBwr: { title: rc("colorScaleBwr") },
  colorScaleRwb: { title: rc("colorScaleRwb") },
  colorScaleWr: { title: rc("colorScaleWr") },
  colorScaleRw: { title: rc("colorScaleRw") },
  colorScaleGw: { title: rc("colorScaleGw") },
  colorScaleWg: { title: rc("colorScaleWg") },
  colorScaleGy: { title: rc("colorScaleGy") },
  colorScaleYg: { title: rc("colorScaleYg") },
  moreColorScaleRules: { title: r("moreColorScaleRules") },
  iconSetList: { title: r("iconSets"), iconClass: "ribbon-button-iconsets" },
  directional: { title: r("directional") },
  shapes: { title: r("shapes") },
  indicators: { title: r("indicators") },
  ratings: { title: r("ratings") },
  iconSetThreeArrowsColored: { title: rc("iconSetThreeArrowsColored") },
  iconSetThreeArrowsGray: { title: rc("iconSetThreeArrowsGray") },
  iconSet3Triangles: { title: rc("iconSet3Triangles") },
  iconSetFourArrowsGray: { title: rc("iconSetFourArrowsGray") },
  iconSetFourArrowsColored: { title: rc("iconSetFourArrowsColored") },
  iconSetFiveArrowsGray: { title: rc("iconSetFiveArrowsGray") },
  iconSetFiveArrowsColored: { title: rc("iconSetFiveArrowsColored") },
  iconSetThreeTrafficLightsUnRimmed: {
    title: rc("iconSetThreeTrafficLightsUnRimmed"),
  },
  iconSetThreeTrafficLightsRimmed: {
    title: rc("iconSetThreeTrafficLightsRimmed"),
  },
  iconSetThreeSigns: { title: rc("iconSetThreeSigns") },
  iconSetFourTrafficLights: { title: rc("iconSetFourTrafficLights") },
  iconSetFourRedToBlack: { title: rc("iconSetFourRedToBlack") },
  iconSetThreeSymbolsCircled: { title: rc("iconSetThreeSymbolsCircled") },
  iconSetThreeSymbolsUnCircled: { title: rc("iconSetThreeSymbolsUnCircled") },
  iconSetThreeFlags: { title: rc("iconSetThreeFlags") },
  iconSetThreeStars: { title: rc("iconSetThreeStars") },
  iconSetFourRatings: { title: rc("iconSetFourRatings") },
  iconSetFiveQuarters: { title: rc("iconSetFiveQuarters") },
  iconSetFiveRatings: { title: rc("iconSetFiveRatings") },
  iconSetFiveBoxes: { title: rc("iconSetFiveBoxes") },
  moreIconSetRules: { title: r("moreIconSetRules") },
  conditionFormatNewRule: {
    title: r("conditionFormatNewRule"),
    iconClass: "ribbon-button-newrule",
  },
  clearRules: { title: r("clearRules"), iconClass: "ribbon-button-clearrules" },
  clearCellRules: { title: r("clearCellRules") },
  clearSheetRules: { title: r("clearSheetRules") },
  conditionFormatManageRule: {
    title: r("conditionFormatManageRule"),
    iconClass: "ribbon-button-managerules",
  },
  formatTable2: {
    title: r("formatTableTitle"),
    text: r("formatTableText"),
    iconClass: "ribbon-button-formattable",
    bigButton: true,
    dropdownMaxWidth: 510,
  },
  formatTableListContent: { title: r("tableStylesList"), type: "listContent" },
  newTableStyle: { title: r("newTableStyle") },
  clearTableStyle: { title: r("clearTableStyle") },
  cellStyles: {
    title: r("cellStyles"),
    text: r("cellStyles"),
    iconClass: "ribbon-button-cellstyles",
    bigButton: true,
    dropdownMaxWidth: 634,
  },
  cellStylesListContent: { title: r("cellStylesList"), type: "listContent" },
  newCellStyle: { title: r("newCellStyle") },
  manageCellState: { title: r("manageCellState") },
  namedCellTemplates: {
    title: r("cellTemplates"),
    text: r("cellTemplates"),
    iconClass: "ribbon-button-namedcelltemplates",
    bigButton: true,
    dropdownMaxWidth: 634,
  },
  namedCellTemplatesListContent: {
    title: r("namedCellTemplatesListContent"),
    type: "listContent",
  },
  cellEditors: {
    title: r("cellEditors"),
    text: r("cellEditors"),
    iconClass: "ribbon-button-celltype",
    bigButton: true,
  },
  cellType: { title: r("cellType"), iconClass: "ribbon-button-celltype-large" },
  ribbonButtonButtonCellType: { title: r("ribbonButtonButtonCellType") },
  checkboxCellType: { title: r("checkboxCellType") },
  comboBoxCellType: { title: r("comboBoxCellType") },
  fileUploadCellType: { title: r("fileUploadCellType") },
  hyperlinkCellType: { title: r("hyperlinkCellType") },
  rangeTemplateCellType: { title: r("rangeTemplateCellType") },
  dataObjectCellType: { title: r("dataObjectCellType") },
  diagonalCellType: { title: r("diagonalCellType") },
  checkboxListCellType: { title: r("checkboxListCellType") },
  radioListCellType: { title: r("radioListCellType") },
  buttonListCellType: { title: r("buttonListCellType") },
  clearCellType: { title: r("clearCellType") },
  cellDropdowns: {
    title: r("cellDropdowns"),
    iconClass: "ribbon-button-celldropdowns",
  },
  calculatorCellType: { title: r("calculatorCellType") },
  colorPickerCellType: { title: r("colorPickerCellType") },
  dateTimePickerCellType: { title: r("dateTimePickerCellType") },
  listCellType: { title: r("listCellType") },
  monthPickerCellType: { title: r("monthPickerCellType") },
  sliderCellType: { title: r("sliderCellType") },
  timePickerCellType: { title: r("timePickerCellType") },
  workflowList: { title: r("workflowList") },
  multiColumnPicker: { title: r("multiColumnPicker") },
  clearCellDropdown: { title: r("clearCellDropdown") },
  cellsInsert: {
    title: r("insert"),
    text: r("insert"),
    iconClass: "ribbon-button-insert",
    bigButton: true,
  },
  insertCells: {
    title: r("insertCells"),
    iconClass: "ribbon-button-insert-cells",
  },
  insertSheetRows: {
    title: r("insertSheetRows"),
    iconClass: "ribbon-button-insert-sheet-rows",
  },
  insertSheetColumns: {
    title: r("insertSheetColumns"),
    iconClass: "ribbon-button-insert-sheet-columns",
  },
  insertSheet: {
    title: r("insertSheet"),
    iconClass: "ribbon-button-insert-sheet",
  },
  cellsDelete: {
    title: r("delete"),
    text: r("delete"),
    iconClass: "ribbon-button-delete",
    bigButton: true,
  },
  deleteCells: {
    title: r("deleteCells"),
    iconClass: "ribbon-button-delete-cells",
  },
  deleteSheetRows: {
    title: r("deleteSheetRows"),
    iconClass: "ribbon-button-delete-sheet-rows",
  },
  deleteSheetColumns: {
    title: r("deleteSheetColumns"),
    iconClass: "ribbon-button-delete-sheet-columns",
  },
  deleteSheet: {
    title: r("deleteSheet"),
    iconClass: "ribbon-button-delete-sheet",
  },
  cellsFormat: {
    title: r("format"),
    text: r("format"),
    iconClass: "ribbon-button-format",
    bigButton: true,
  },
  cellFormatRowHeight: {
    title: r("rowHeight"),
    iconClass: "ribbon-button-row-height",
  },
  autoFitRowHeight: { title: r("autofitRowHeight") },
  defaultRowHeight: { title: r("defaultHeight") },
  cellFormatColumnWidth: {
    title: r("columnWidth"),
    iconClass: "ribbon-button-column-width",
  },
  autoFitColumnWidth: { title: r("autofitColumnWidth") },
  defaultColumnWidth: { title: r("defaultWidth") },
  hideRows: { title: r("hideRows") },
  hideColumns: { title: r("hideColumns") },
  unHideRows: { title: r("unHideRows") },
  unHideColumns: { title: r("unHideColumns") },
  headers: { title: rc("headers") },
  cellFormatProtectSheet: {
    title: r("protectSheet"),
    iconClass: "ribbon-button-protect-sheet",
  },
  unProtectSheet: {
    title: r("unProtectSheet"),
    iconClass: "ribbon-button-protect-sheet",
  },
  lockCells: {
    title: r("lockCells"),
    iconClass: "ribbon-button-protect-sheet",
  },
  unLockCells: {
    title: r("unLockCells"),
    iconClass: "ribbon-button-unlock-cells",
  },
  editingAutoSum: {
    title: r("editingAutoSum"),
    text: r("sum"),
    iconClass: "ribbon-button-autosum",
  },
  // TASK 153: "Sum" is also a dropdown ROW (both AutoSum lists) — it carries the sigma glyph there.
  sum: { title: r("sum"), iconClass: "ribbon-button-autosum" },
  average: { title: r("average") },
  countNumbers: { title: r("countNumbers") },
  max: { title: r("max") },
  min: { title: r("min") },
  editingFillDown: {
    title: r("editingFillDown"),
    text: r("fill"),
    iconClass: "ribbon-button-edit-fill",
  },
  // TASK 153: the trial's Fill dropdown rows carry the grey-frame/orange-arrow glyphs.
  down: { title: r("down"), iconClass: "ribbon-button-fill-down" },
  right: { title: r("right"), iconClass: "ribbon-button-fill-right" },
  up: { title: r("up"), iconClass: "ribbon-button-fill-up" },
  left: { title: r("left"), iconClass: "ribbon-button-fill-left" },
  series: { title: r("series") },
  clear: {
    title: r("clear"),
    text: r("clear"),
    iconClass: "ribbon-button-edit-clear",
  },
  clearAll: { title: r("clearAll") },
  clearFormat: { title: r("clearFormat") },
  clearContent: { title: r("clearContent") },
  clearComments: { title: r("clearComments") },
  editingSortFilter: {
    title: r("sortFilterTitle"),
    text: r("sortFilterText"),
    iconClass: "ribbon-button-sortfilter",
    bigButton: true,
  },
  // TASK 153: the trial's Sort & Filter dropdown rows carry the letter/funnel glyphs
  // (measured DPR3 crops: AZ = blue A + orange Z + grey down arrow, funnel #367fc9,
  // clear = funnel + orange X, reapply = pale funnel + pale orange loop).
  sortAZ: { title: r("sortAZ"), iconClass: "ribbon-button-sortAZ" },
  sortZA: { title: r("sortZA"), iconClass: "ribbon-button-sortZA" },
  customSortEditing: { title: r("customSortEditing") },
  setFilter: { title: r("setFilter"), iconClass: "ribbon-button-filter" },
  clearFilter: { title: r("clearFilter"), iconClass: "ribbon-button-clearfilter" },
  reapplyFilter: { title: r("reapplyFilter"), iconClass: "ribbon-button-reapplyfilter" },
  editingFind: {
    title: r("editingFind"),
    text: r("find"),
    iconClass: "ribbon-button-find",
    bigButton: true,
  },
  find: { title: r("find1") },
  replace: { title: r("replace1") },
  goto: { title: r("goto") },
  gotoSpecial: { title: r("gotoSpecial") },

  /* TASK 75 r3: command names the trial's registry exposes for context-menu, panel and
   * dialog-launcher paths. Ours routed them only internally, so `getCommand(name)` was
   * undefined; register them (behaviour routes through designer-commands aliases). */
  contextMenuCopy: { title: rc("contextMenuCopy") },
  contextMenuCut: { title: rc("contextMenuCut") },
  contextMenuPaste: { title: rc("contextMenuPaste") },
  contextMenuUnhideSheet: { title: rc("contextMenuUnhideSheet") },
  insertCopiedCells: { title: rc("insertCopiedCells") },
  insertCutCells: { title: rc("insertCutCells") },
  designerPasteAll: { title: rc("designerPasteAll") },
  designerPasteFormatting: { title: rc("designerPasteFormatting") },
  designerPasteValues: { title: rc("designerPasteValues") },
  columnWidth: { title: rc("columnWidth") },
  rowHeight: { title: rc("rowHeight") },
  defineName: { title: rc("defineName") },
  link: { title: rc("link") },
  editHyperlink: { title: rc("editHyperlink") },
  removeHyperlink: { title: rc("removeHyperlink") },
  /* TASK 77 (probe t77-official-labels.json): the trial's Command Palette lists these commands
   * with the resource text ('Protect Sheet...'), while the Review ribbon uses the separate
   * `cellFormatProtectSheet` name for its caption — the palette title must carry the ellipsis. */
  protectSheet: { title: r("protectSheet") },
  unprotectSheet: { title: rc("unprotectSheet") },
  showTabColor: { title: rc("showTabColor") },
  sort: { title: rc("sort") },
  fileMenuPanel: { title: rc("fileMenuPanel") },
  formulaBarPanel: { title: rc("formulaBarPanel") },
  statusBarPanel: { title: rc("statusBarPanel") },
  "gc.spread.contextMenu.insertRows": { title: rc("contextMenuInsert") },
  "gc.spread.contextMenu.deleteRows": { title: rc("contextMenuDelete") },
  "gc.spread.contextMenu.insertColumns": { title: rc("contextMenuInsert") },
  "gc.spread.contextMenu.deleteColumns": { title: rc("contextMenuDelete") },
  "gc.spread.contextMenu.hideRows": { title: rc("contextMenuHide") },
  "gc.spread.contextMenu.unhideRows": { title: rc("contextMenuUnhide") },
  "gc.spread.contextMenu.hideColumns": { title: rc("contextMenuHide") },
  "gc.spread.contextMenu.unhideColumns": { title: rc("contextMenuUnhide") },
  "gc.spread.contextMenu.clearContents": {
    title: rc("contextMenuClearContents"),
  },
  "gc.spread.contextMenu.insertSheet": { title: rc("contextMenuInsert") },
  "gc.spread.contextMenu.deleteSheet": { title: rc("contextMenuDelete") },
  "gc.spread.contextMenu.hideSheet": { title: rc("contextMenuHide") },
  "gc.spread.contextMenu.filter": { title: rc("contextMenuFilter") },
  "gc.spread.contextMenu.insertComment": {
    title: rc("contextMenuInsertComment"),
  },
  "gc.spread.contextMenu.deleteComment": {
    title: rc("contextMenuDeleteComment"),
  },
  "gc.spread.contextMenu.toggleComment": { title: rc("toggleComment") },

  /* TASK 152 (`.probe/t152/shape2.json`, the trial's own `getCommand(name)` descriptors): the
   * ribbon GROUP INDICATORS (the small launcher in a group's corner) are executable commands on
   * the trial, and every comment path of the context menu is registered WITHOUT `execute`
   * (`exec:false` measured) — the menu item itself dispatches, not the public command. Ours
   * either lacked the name (so `getCommand(...)` was undefined and the dialog was unreachable
   * through the public API) or, for the comment rows, exposed an `execute` the trial does not. */
  indicatorPage: { tip: "${res.ribbon.pageLayout.scaleToFit.indicator}" },
  indicatorSheet: { tip: "${res.ribbon.pageLayout.sheetOptions.indicator}" },
  indicatorOutline: {
    tip: "${res.ribbon.data.outlineIndicator}",
    enableContext:
      "!IsActualProtected && AllowOutline && !ChartSelected && !ShapeSelected && !FloatingObjectSelected && !pictureSelected && !SlicerSelected && !SelectedOrEditComments",
  },
  indicatorAlignment: {
    tip: r("alignmentIndicator"),
    enableContext: FC_INDICATOR_ENABLE,
  },
  indicatorFonts: {
    tip: r("fontsIndicator"),
    enableContext: FC_INDICATOR_ENABLE,
  },
  indicatorNumbers: {
    tip: r("numbersIndicator"),
    enableContext: FC_INDICATOR_ENABLE,
  },
  formatComment: {
    text: "${res.contextMenu.formatComment}",
    visibleContext:
      "!ActiveCellHasThreadedComment && (ClickViewport && HasComments && AllowEditObject && HasComments && AllowEditObject)",
  },
  threadedCommentPanel: {
    title: "${res.selectionPanel.selection}",
  },
  "gc.spread.contextMenu.insertThreadedComment": {
    text: "${res.contextMenu.newThreadedComment}",
  },
  "gc.spread.contextMenu.deleteThreadedComment": {
    text: "${res.contextMenu.deleteThreadedComment}",
  },
  "gc.spread.contextMenu.editComment": {
    text: "${res.contextMenu.editComment}",
  },
  "gc.spread.contextMenu.replyToThreadedComment": {
    text: "${res.contextMenu.replyToThreadedComment}",
  },
};

export function createCommandMap(): Record<string, ICommand> {
  const map: Record<string, ICommand> = {};
  for (const [commandName, spec] of Object.entries(specs)) {
    const { ...rest } = spec;
    map[commandName] = { commandName, ...rest } as ICommand;
  }
  // The default command map is public API; users can add or replace entries.
  return map;
}

/* TASK 135: registry-surface contract measured on the official runtime through the
 * public API (`getCommand(name).execute/getState`, TASK 135 battery over every ribbon
 * command). The official attaches `getState` to the first set and registers NO `execute`
 * for the second (their ribbon buttons drive internal dispatch instead — ours routes
 * through `executeBuiltin`, which keeps those buttons working, but the public command
 * objects must stay shaped like the official ones). */
export const OFFICIAL_GETSTATE_COMMANDS = new Set([
  "ThemeColors",
  "ThemeFonts",
  "ThemeSetting",
  "accountingFormat",
  "angleClockwise",
  "angleCounterclockwise",
  "autoGenerateLabel",
  "backColor",
  "bottomAlign",
  "calculationOptionAutomatic",
  "calculationOptionManual",
  "calculationOptionPartial",
  "cellStylesListContent",
  "centerAlign",
  "currencyFormat",
  "fitPageScale",
  "fitPageTall",
  "fitPageWidth",
  "focusCell",
  "focusCellColorPicker",
  "focusCellMenuItem",
  "focusCellShowAutoHighlight",
  "fontDoubleUnderline",
  "fontFamily",
  "fontItalic",
  "fontSize",
  "fontUnderline",
  "fontWeight",
  "foreColor",
  "formatGeneral",
  "formatPainter",
  "formatTableListContent",
  "formulaLookupReference",
  "formulaMathTrig",
  "formulaText",
  "fractionFormat",
  "insertPivotTableFromDataTable",
  "insertShape",
  "insertTableFromDataTable",
  "leftAlign",
  "logicalFormula",
  "longDateformat",
  "mergeCenter",
  "middleAlign",
  "moreFunctions",
  "namedCellTemplatesListContent",
  "numberFormat",
  "orientationLandscape",
  "orientationPortrait",
  "pageLayoutPrintGridlines",
  "pageLayoutPrintHeadings",
  "pageLayoutViewGridlines",
  "pageLayoutViewHeadings",
  "percentageFormat",
  "printLineVisible",
  "redoList",
  "ribbonNumberFormat",
  "rightAlign",
  "rotateTextDown",
  "rotateTextUp",
  "scientificFormat",
  "selectionPaneButton",
  "shortDateFormat",
  "showFormulaEditorPanel",
  "showFormulas",
  "showHideColumnHeader",
  "showHideHGridLine",
  "showHideNewTab",
  "showHideRowHeader",
  "showHideTabStrip",
  "showHideVGridLine",
  "showScenarioPanel",
  "templateDesignMode",
  "textFormat",
  "timeFormat",
  "topAlign",
  "undoList",
  "verticalText",
  "worksheetBackgroundOverContent",
  "worksheetBackgroundRepeat",
  "wrapText",
]);
/* Commands whose official getState result contains no `value` field even though the
 * ribbon shows one (the trial feeds those controls from internal state). TASK 135. */
export const OFFICIAL_STATE_NO_VALUE = new Set([
  'fontFamily', 'fontSize', 'ribbonNumberFormat', 'fitPageWidth', 'fitPageTall', 'fitPageScale',
]);
/* TASK 139 (batteries `ui.ribbon_undo` official `step0.ribbon:undo.ret={}` and `dsn.deleteCells`
 * official `run.ret={}`): the official public `execute` of these commands resolves to an EMPTY
 * record (the others resolve to undefined). */
export const OFFICIAL_EMPTY_RECORD_COMMANDS = new Set(['undo', 'redo', 'deleteCells']);
export const OFFICIAL_NO_EXECUTE_COMMANDS = new Set([
  "areaChartGroup",
  "barChartGroup",
  "barSparklineGroup",
  "breaks",
  "bubbleChartGroup",
  "calculationOptionsPanel",
  "calendarSparklineGroup",
  "cellDropdowns",
  "cellEditors",
  "cellStyles",
  "cellType",
  "cellsDelete",
  "cellsFormat",
  "cellsInsert",
  "clearRules",
  "colorScalesList",
  "colorScalesList2",
  "columnChartGroup",
  "columnOrBarChartPreview",
  "comboChartGroup",
  "comboChartPreview",
  "conditionFormat",
  "dataBar",
  "directional",
  "doughnutChartGroup",
  "editingFind",
  "editingSortFilter",
  "focusCellColor",
  "formatTable2",
  "funnelChartGroup",
  "funnelOrStockChartPreview",
  "gradientFill",
  "group",
  "highlightCellsRules",
  "iconSetList",
  "indicators",
  "insertPicture",
  "lineChartGroup",
  "lineOrAreaChartPreview",
  "lineSparklineGroup",
  "marginSelector",
  "margins",
  "namedCellTemplates",
  "orientation",
  "orientationList",
  "otherSparklineGroup",
  "pageLayoutGridLineSeparator",
  "pageLayoutGridlinesText",
  "pageLayoutHeadingsText",
  "paperKindSelector",
  "paperSize",
  "pieChartGroup",
  "pieOrDoughnutChartPreview",
  "pieSparklineGroup",
  "printArea",
  "radarChartGroup",
  "ratings",
  "ribbonNumberFormat",
  "scaleToFitHeightText",
  "scaleToFitScaleText",
  "scaleToFitWidthText",
  "scatterChartGroup",
  "scatterOrBubbleChartPreview",
  "scatterSparklineGroup",
  "shapes",
  "solidFill",
  "sparklineGallery",
  "stockChartGroup",
  "sunburstChartGroup",
  "topBottomRules",
  "treeMapOrSunburstChartPreview",
  "treemapChartGroup",
  "ungroup",
  "viewportFreezePanes",
  "waterfallChartGroup",
  "whatIfAnalysis",
  /* TASK 152 (`.probe/t152/shape2.json`): the trial registers every comment row of the context
   * menu and the threaded-comment panel toggle WITHOUT `execute` — the menu item / panel button
   * dispatches internally, `getCommand(name).execute` stays undefined. */
  "gc.spread.contextMenu.insertComment",
  "gc.spread.contextMenu.deleteComment",
  "gc.spread.contextMenu.toggleComment",
  "gc.spread.contextMenu.insertThreadedComment",
  "gc.spread.contextMenu.deleteThreadedComment",
  "gc.spread.contextMenu.replyToThreadedComment",
  "gc.spread.contextMenu.editComment",
  "threadedCommentPanel",
]);

export { specs as builtinCommandSpecs };

/* Remaining tabs ----------------------------------------------------------- */
/* Ribbon galleries: the trial's own function lists (see function-library.ts). */
const functionList = (category: string): { text: string; value: string }[] =>
  ribbonFunctions(category).map((name) => ({ text: name, value: name }));

const tabSpecs: Record<string, Spec> = {
  insertTable: {
    text: rc("insertTableText"),
    title: rc("insertTable"),
    iconClass: "ribbon-button-table",
    bigButton: true,
    dropdownMaxWidth: 190,
  },
  insertTableFromDataTable: {
    text: rc("insertTableFromDataTableText"),
    title: rc("insertTableFromDataTable"),
    type: "dropdown",
    dropdownArrow: true,
    iconClass: "ribbon-button-table-from-data-table",
  },
  insertChart: {
    text: rc("insertChartText"),
    title: rc("insertChart"),
    iconClass: "ribbon-button-chart",
    bigButton: true,
    maxWidth: 50,
  },
  columnOrBarChartPreview: {
    title: rc("columnOrBarChartPreview"),
    iconClass: "ribbon-button-chart-column",
    dropdownMaxWidth: 220,
  },
  treeMapOrSunburstChartPreview: {
    title: rc("treeMapOrSunburstChartPreview"),
    iconClass: "ribbon-button-chart-treemap",
    dropdownMaxWidth: 190,
  },
  funnelOrStockChartPreview: {
    title: rc("funnelOrStockChartPreview"),
    iconClass: "ribbon-button-chart-funnel",
    dropdownMaxWidth: 220,
  },
  lineOrAreaChartPreview: {
    title: rc("lineOrAreaChartPreview"),
    iconClass: "ribbon-button-chart-line",
    dropdownMaxWidth: 220,
  },
  pieOrDoughnutChartPreview: {
    title: rc("pieOrDoughnutChartPreview"),
    iconClass: "ribbon-button-chart-pie",
    dropdownMaxWidth: 180,
  },
  comboChartPreview: {
    title: rc("comboChartPreview"),
    iconClass: "ribbon-button-chart-combo",
    dropdownMaxWidth: 210,
  },
  scatterOrBubbleChartPreview: {
    title: rc("scatterOrBubbleChartPreview"),
    iconClass: "ribbon-button-chart-scatter",
    dropdownMaxWidth: 210,
  },
  insertBarCode: {
    text: rc("insertBarCodeText"),
    title: rc("insertBarCode"),
    iconClass: "ribbon-button-barcode",
    bigButton: true,
    maxWidth: 56.703125,
  },
  sparklineGallery: {
    text: rc("sparklineGalleryText"),
    title: rc("sparklineGallery"),
    iconClass: "ribbon-insert-sparkline-gallery",
    bigButton: true,
    dropdownMaxWidth: 220,
  },
  insertPicture: {
    text: rc("insertPictureText"),
    title: rc("insertPicture"),
    type: "dropdown",
    iconClass: "ribbon-button-picture-big",
    bigButton: true,
    dropdownMaxWidth: 170,
  },
  insertShape: {
    text: rc("insertShapeText"),
    title: rc("insertShape"),
    type: "dropdown",
    iconClass: "ribbon-button-shapes",
    bigButton: true,
    dropdownMaxWidth: 190,
  },
  insertCameraShape: {
    text: rc("insertCameraShapeText"),
    title: rc("insertCameraShape"),
    iconClass: "ribbon-button-camera-shape",
    bigButton: true,
    maxWidth: 54.69,
  },
  insertFormControlShape: {
    text: rc("insertFormControlShapeText"),
    title: rc("insertFormControlShape"),
    type: "dropdown",
    iconClass: "ribbon-button-formControl",
    bigButton: true,
    dropdownMaxWidth: 190,
  },
  insertHyperLink: {
    text: rc("insertHyperLinkText"),
    title: rc("insertHyperLink"),
    iconClass: "ribbon-button-hyperlink",
    bigButton: true,
    maxWidth: 62.015625,
  },
  insertCheckbox: {
    text: rc("insertCheckbox"),
    title: rc("insertCheckbox"),
    iconClass: "ribbon-button-checkbox-cell-type",
    bigButton: true,
    maxWidth: 66.703125,
  },
  InsertTextBox: {
    text: rc("InsertTextBoxText"),
    title: rc("InsertTextBox"),
    iconClass: "ribbon-button-insert-textBox",
    bigButton: true,
    maxWidth: 58.03125,
  },

  /* Shape Format contextual tab (task 8). */
  shapeFormatInsertShapes: {
    text: rc("shapeFormatInsertShapesText"),
    title: rc("shapeFormatInsertShapes"),
    type: "dropdown",
    iconClass: "ribbon-button-shapes",
    bigButton: true,
    maxWidth: 47,
  },
  changeShape: {
    text: rc("changeShape"),
    title: rc("changeShape"),
    type: "dropdown",
    iconClass: "ribbon-button-shape-change",
    bigButton: true,
    maxWidth: 56.7,
    dropdownList: [
      { text: rcT("rectangle"), value: "1" },
      { text: rcT("roundedRectangle"), value: "5" },
      { text: rcT("parallelogram"), value: "2" },
      { text: rcT("trapezoid"), value: "3" },
      { text: rcT("diamond"), value: "4" },
      { text: rcT("octagon"), value: "6" },
      { text: rcT("isoscelesTriangle"), value: "7" },
      { text: rcT("rightTriangle"), value: "8" },
      { text: rcT("oval"), value: "9" },
      { text: rcT("hexagon"), value: "10" },
      { text: rcT("pentagon"), value: "12" },
      { text: rcT("heart"), value: "21" },
      { text: rcT("smileyFace"), value: "17" },
      { text: rcT("rightArrow"), value: "33" },
    ],
  },
  shapeStyle1: { title: rc("shapeStyle1"), iconClass: "ribbon-shape-style-1" },
  shapeStyle2: { title: rc("shapeStyle2"), iconClass: "ribbon-shape-style-2" },
  shapeStyle3: { title: rc("shapeStyle3"), iconClass: "ribbon-shape-style-3" },
  shapeStyle4: { title: rc("shapeStyle4"), iconClass: "ribbon-shape-style-4" },
  shapeStyle5: { title: rc("shapeStyle5"), iconClass: "ribbon-shape-style-5" },
  shapeStyle6: { title: rc("shapeStyle6"), iconClass: "ribbon-shape-style-6" },
  shapeStyle7: { title: rc("shapeStyle7"), iconClass: "ribbon-shape-style-7" },
  /* The gallery spinner of the trial's Shape Styles strip (TASK 55): a dropdown listing all quick styles. */
  shapeStylesMore: { title: rc("shapeStylesMore"), type: "dropdown" },
  shapeAltText: {
    text: rc("shapeAltText"),
    title: rc("shapeAltText"),
    iconClass: "ribbon-button-shape-alt-text",
    bigButton: true,
    maxWidth: 47,
  },
  shapeRotate: {
    text: rc("shapeRotate"),
    title: rc("shapeRotate"),
    type: "dropdown",
    iconClass: "ribbon-button-rotate-shape",
    bigButton: true,
    maxWidth: 47,
    dropdownList: [
      { text: rcT("rotateRight90"), value: "right" },
      { text: rcT("rotateLeft90"), value: "left" },
    ],
  },
  shapeGroup: {
    text: rc("shapeGroup"),
    title: rc("shapeGroup"),
    iconClass: "ribbon-button-shape-group",
    bigButton: true,
    maxWidth: 47,
  },
  shapeUnGroup: {
    text: rc("shapeUnGroup"),
    title: rc("shapeUnGroup"),
    iconClass: "ribbon-button-shape-ungroup",
  },
  shapeAlign: {
    text: rc("shapeAlign"),
    title: rc("shapeAlign"),
    type: "dropdown",
    iconClass: "ribbon-thumbnail-shapealign",
    bigButton: true,
    maxWidth: 47,
    dropdownList: [
      { text: rcT("left"), value: "left" },
      { text: rcT("center"), value: "center" },
      { text: rcT("right"), value: "right" },
      { text: rcT("top"), value: "top" },
      { text: rcT("middle"), value: "middle" },
      { text: rcT("bottom"), value: "bottom" },
    ],
  },
  shapeArrange: {
    text: rc("shapeArrange"),
    title: rc("shapeArrange"),
    type: "dropdown",
    iconClass: "ribbon-thumbnail-shape-arrange",
    bigButton: true,
    maxWidth: 56.7,
  },
  bringShapeToFront: {
    text: rc("bringShapeToFront"),
    title: rc("bringShapeToFront"),
    iconClass: "ribbon-button-shape-bring-to-front",
  },
  bringShapeForward: {
    text: rc("bringShapeForward"),
    title: rc("bringShapeForward"),
    iconClass: "ribbon-button-shape-bring-forward",
    bigButton: true,
    maxWidth: 72,
  },
  sendShapeBackward: {
    text: rc("sendShapeBackward"),
    title: rc("sendShapeBackward"),
    iconClass: "ribbon-button-shape-send-backward",
    bigButton: true,
    maxWidth: 72,
  },
  sendShapeToBack: {
    text: rc("sendShapeToBack"),
    title: rc("sendShapeToBack"),
    iconClass: "ribbon-button-shape-send-to-back",
  },
  shapeSize: {
    text: rc("shapeSize"),
    title: rc("shapeSize"),
    type: "dropdown",
    iconClass: "ribbon-thumbnail-shapesize",
    bigButton: true,
    maxWidth: 47,
  },
  shapeFormatPane: {
    text: rc("shapeFormatPaneText"),
    title: rc("shapeFormatPane"),
    iconClass: "ribbon-button-formatPane",
    bigButton: true,
    maxWidth: 56.7,
  },

  ThemeSetting: {
    text: rc("ThemeSetting"),
    title: rc("ThemeSetting"),
    type: "ThemeSetting",
    iconClass: "ribbon-thumbnail-themes",
    bigButton: true,
    dropdownMaxWidth: 210,
  },
  ThemeColors: {
    text: rc("ThemeColorsText"),
    title: rc("ThemeColors"),
    type: "ThemeColors",
  },
  ThemeFonts: {
    text: rc("ThemeFontsText"),
    title: rc("ThemeFonts"),
    type: "ThemeFonts",
  },
  margins: {
    text: rc("margins"),
    title: rc("margins"),
    iconClass: "ribbon-button-margins",
    bigButton: true,
    dropdownMaxWidth: 270,
  },
  orientation: {
    text: rc("orientationText"),
    title: rc("orientation"),
    type: "dropdown",
    iconClass: "ribbon-button-page-layout-orientation",
    bigButton: true,
    dropdownMaxWidth: 180,
  },
  paperSize: {
    text: rc("paperSize"),
    title: rc("paperSize"),
    type: "dropdown",
    iconClass: "ribbon-button-paper-size",
    bigButton: true,
    dropdownMaxWidth: 170,
  },
  printArea: {
    text: rc("printArea"),
    title: rc("printArea"),
    type: "dropdown",
    iconClass: "ribbon-button-print-area",
    bigButton: true,
    dropdownMaxWidth: 160,
  },
  breaks: {
    text: rc("breaks"),
    title: rc("breaks"),
    type: "dropdown",
    iconClass: "ribbon-button-breaks",
    bigButton: true,
    dropdownMaxWidth: 180,
  },
  printTitles: {
    text: rc("printTitles"),
    title: rc("printTitles"),
    iconClass: "ribbon-button-print-titles",
    bigButton: true,
    maxWidth: 68.015625,
  },
  worksheetBackground: {
    maxWidth: 70,
    text: rc("worksheetBackgroundText"),
    title: rc("worksheetBackground"),
    iconClass: "ribbon-button-page-setup-background",
    bigButton: true,
  },
  // TASK 110: the trial's swap-in button (visible only while a worksheet background is set).
  deleteWorksheetBackground: {
    maxWidth: 70,
    text: rc("deleteWorksheetBackgroundText"),
    title: rc("deleteWorksheetBackground"),
    iconClass: "ribbon-button-page-setup-background",
    bigButton: true,
  },
  worksheetBackgroundRepeat: {
    text: rc("worksheetBackgroundRepeat"),
    title: rc("worksheetBackgroundRepeat"),
    type: "checkbox",
  },
  worksheetBackgroundOverContent: {
    text: rc("worksheetBackgroundOverContent"),
    title: rc("worksheetBackgroundOverContent"),
    type: "checkbox",
  },
  scaleToFitWidthText: {
    text: rc("scaleToFitWidthTextText"),
    title: rc("scaleToFitWidthText"),
    type: "label",
    iconClass: "ribbon-button-scale-to-fit-page-width-text",
  },
  scaleToFitHeightText: {
    text: rc("scaleToFitHeightTextText"),
    title: rc("scaleToFitHeightText"),
    type: "label",
    iconClass: "ribbon-button-scale-to-fit-page-height-text",
  },
  scaleToFitScaleText: {
    text: rc("scaleToFitScaleTextText"),
    title: rc("scaleToFitScaleText"),
    type: "label",
    iconClass: "ribbon-button-scale-to-fit-scale-text",
  },
  fitPageWidth: {
    title: rc("fitPageWidth"),
    type: "comboBox",
    comboWidth: 80,
    dropdownList: FIT_PAGE_OPTIONS.map((text) => ({
      text: rcT(text.key),
      value: text.value,
    })),
  },
  fitPageTall: {
    title: rc("fitPageTall"),
    type: "comboBox",
    comboWidth: 80,
    dropdownList: FIT_PAGE_OPTIONS.map((text) => ({
      text: rcT(text.key),
      value: text.value,
    })),
  },
  fitPageScale: { title: rc("fitPageScale"), type: "spinner" },
  pageLayoutGridlinesText: {
    maxWidth: 55.359375,
    text: rc("pageLayoutGridlinesText"),
    title: rc("pageLayoutGridlinesText"),
    type: "label",
  },
  pageLayoutViewGridlines: {
    text: rc("pageLayoutViewGridlinesText"),
    title: rc("pageLayoutViewGridlines"),
    type: "checkbox",
  },
  pageLayoutPrintGridlines: {
    text: rc("pageLayoutPrintGridlinesText"),
    title: rc("pageLayoutPrintGridlines"),
    type: "checkbox",
  },
  pageLayoutHeadingsText: {
    maxWidth: 58.703125,
    text: rc("pageLayoutHeadingsText"),
    title: rc("pageLayoutHeadingsText"),
    type: "label",
  },
  pageLayoutViewHeadings: {
    text: rc("pageLayoutViewHeadingsText"),
    title: rc("pageLayoutViewHeadings"),
    type: "checkbox",
  },
  pageLayoutPrintHeadings: {
    text: rc("pageLayoutPrintHeadingsText"),
    title: rc("pageLayoutPrintHeadings"),
    type: "checkbox",
  },
  printLineVisible: {
    text: rc("printLineVisible"),
    title: rc("printLineVisible"),
    type: "checkbox",
  },
  // TASK 135: the official models the gridline divider in Sheet Options as a command of
  // type `RibbonSeparator` guarded by a context expression, not as a config separator.
  pageLayoutGridLineSeparator: {
    type: "RibbonSeparator",
    height: 17,
    visibleContext: "!ReportSheetActive",
  },
  // TASK 135: margin/paper pickers are SolidSpreadTemplate rows in the official registry
  // (no execute/getState — the menu drives them), matching the measured key sets.
  marginSelector: {
    text: rc("marginSelector"),
    title: rc("marginSelector"),
    type: "SolidSpreadTemplate",
  },
  customMargins: { text: rc("customMargins"), title: rc("customMargins") },
  orientationPortrait: {
    text: rc("orientationPortrait"),
    title: rc("orientationPortrait"),
    iconClass: "ribbon-control-orientationportrait",
  },
  orientationLandscape: {
    text: rc("orientationLandscape"),
    title: rc("orientationLandscape"),
    iconClass: "ribbon-control-orientationlandscape",
  },
  paperKindSelector: {
    text: rc("paperKindSelector"),
    title: rc("paperKindSelector"),
    type: "SolidSpreadTemplate",
  },
  setPrintArea: {
    text: rc("setPrintArea"),
    title: rc("setPrintArea"),
    iconClass: "ribbon-button-print-area",
  },
  clearPrintArea: { text: rc("clearPrintArea"), title: rc("clearPrintArea") },
  insertPageBreak: {
    text: rc("insertPageBreak"),
    title: rc("insertPageBreak"),
    type: "button",
  },
  removePageBreak: {
    text: rc("removePageBreak"),
    title: rc("removePageBreak"),
    type: "button",
  },
  resetAllPageBreaks: {
    text: rc("resetAllPageBreaks"),
    title: rc("resetAllPageBreaks"),
    type: "button",
  },

  // TASK 135: the official has no marginNormal/marginWide/... or paperLetter/... commands —
  // the preset rows live inside the marginSelector/paperKindSelector templates.
  insertFunction: {
    text: rc("insertFunction"),
    title: rc("insertFunction"),
    iconClass: "ribbon-button-insertfunction",
    bigButton: true,
    maxWidth: 70,
  },
  formulaAutoSum: {
    text: rc("formulaAutoSum"),
    title: rc("formulaAutoSum"),
    iconClass: "ribbon-button-autosum",
    bigButton: true,
    dropdownMaxWidth: 160,
  },
  formulaFinancial: {
    text: rc("formulaFinancial"),
    title: rc("formulaFinancial"),
    type: "dropdown",
    iconClass: "ribbon-button-financialfunction",
    bigButton: true,
    dropdownList: functionList("Financial"),
  },
  logicalFormula: {
    text: rc("logicalFormula"),
    title: rc("logicalFormula"),
    type: "dropdown",
    iconClass: "ribbon-button-logicalfunction",
    bigButton: true,
    dropdownList: functionList("Logical"),
  },
  formulaText: {
    text: rc("formulaText"),
    title: rc("formulaText"),
    type: "dropdown",
    iconClass: "ribbon-button-textfunction",
    bigButton: true,
    dropdownList: functionList("Text"),
  },
  formulaDateTime: {
    text: rc("formulaDateTime"),
    title: rc("formulaDateTime"),
    type: "dropdown",
    iconClass: "ribbon-button-datetimefunction",
    bigButton: true,
    dropdownList: functionList("Date and Time"),
  },
  formulaLookupReference: {
    text: rc("formulaLookupReference"),
    title: rc("formulaLookupReference"),
    type: "dropdown",
    iconClass: "ribbon-button-lookupreferencefunction",
    bigButton: true,
    dropdownList: functionList("Lookup and Reference"),
  },
  formulaMathTrig: {
    text: rc("formulaMathTrig"),
    title: rc("formulaMathTrig"),
    type: "dropdown",
    iconClass: "ribbon-button-mathtrigfunction",
    bigButton: true,
    dropdownList: functionList("Math and Trigonometry"),
  },
  ...(Object.fromEntries(
    moreFunctionCategories.map((entry) => [
      entry.command,
      {
        text: entry.label,
        title: entry.label,
        type: "dropdown" as const,
        iconClass: "ribbon-button-insertfunction",
        bigButton: true,
        dropdownList: functionList(entry.category),
      },
    ]),
  ) as Record<string, Spec>),
  moreFunctions: {
    text: rc("moreFunctions"),
    title: rc("moreFunctions"),
    type: "dropdown",
    iconClass: "ribbon-button-morefunction",
    bigButton: true,
    // TASK 153 (DPR3 pair): the trial's "More Functions..." dropdown is text-only (no leading glyphs).
    dropdownList: moreFunctionCategories.map((entry) => ({
      text: entry.label,
      value: entry.category,
    })),
  },
  nameManager: {
    text: rc("nameManager"),
    title: rc("nameManager"),
    iconClass: "ribbon-button-namemanager",
    bigButton: true,
    maxWidth: 70,
  },
  showFormulas: {
    text: rc("showFormulas"),
    title: rc("showFormulas"),
    type: "checkbox",
    iconClass: "ribbon-show-formulas",
  },
  showFormulaEditorPanel: {
    text: rc("showFormulaEditorPanel"),
    title: rc("showFormulaEditorPanel"),
    type: "checkbox",
    iconClass: "gc-formula-editor-panel-ribbon-show",
  },
  calculationOptionsPanel: {
    text: rc("calculationOptionsPanel"),
    title: rc("calculationOptionsPanel"),
    iconClass: "ribbon-button-calculationoptions",
    bigButton: true,
    dropdownMaxWidth: 230,
  },
  calculationOptionAutomatic: {
    text: rc("calculationOptionAutomaticText"),
    title: rc("calculationOptionAutomatic"),
  },
  calculationOptionPartial: {
    text: rc("calculationOptionPartialText"),
    title: rc("calculationOptionPartial"),
  },
  calculationOptionManual: {
    text: rc("calculationOptionManualText"),
    title: rc("calculationOptionManual"),
  },
  calculateNow: {
    maxWidth: 115.38,
    text: rc("calculateNowText"),
    title: rc("calculateNow"),
    iconClass: "ribbon-button-calculateNow",
  },
  calculateSheet: {
    maxWidth: 122.73,
    text: rc("calculateSheetText"),
    title: rc("calculateSheet"),
    iconClass: "ribbon-button-calculateSheet",
  },

  templateDesignMode: {
    text: rc("templateDesignModeText"),
    title: rc("templateDesignMode"),
    type: "RibbonList",
    iconClass: "ribbon-button-template",
    bigButton: true,
    dropdownMaxWidth: 220,
  },
  editLinks: {
    text: rc("editLinks"),
    title: rc("editLinks"),
    iconClass: "ribbon-button-editLinks",
    bigButton: true,
    maxWidth: 64.03125,
  },
  sortAZData: { title: rc("sortAZData"), iconClass: "ribbon-button-sortAZ" },
  sortZAData: { title: rc("sortZAData"), iconClass: "ribbon-button-sortZA" },
  customSortData: {
    text: rc("customSortDataText"),
    title: rc("customSortData"),
    iconClass: "ribbon-button-sort",
    bigButton: true,
    maxWidth: 50,
  },
  setFilterData: {
    text: rc("setFilterData"),
    title: rc("setFilterData"),
    iconClass: "ribbon-button-filter",
    bigButton: true,
    maxWidth: 50,
  },
  clearFilterData: {
    maxWidth: 66.69,
    text: rc("clearFilterDataText"),
    title: rc("clearFilterData"),
    iconClass: "ribbon-button-clearfilter",
  },
  reapplyFilterData: {
    maxWidth: 82.03125,
    text: rc("reapplyFilterData"),
    title: rc("reapplyFilterData"),
    iconClass: "ribbon-button-reapplyfilter",
  },
  textToColumn: {
    text: rc("textToColumn"),
    title: rc("textToColumn"),
    iconClass: "ribbon-button-textToColumn",
    bigButton: true,
    maxWidth: 70,
  },
  dataValidation: {
    text: rc("dataValidation"),
    title: rc("dataValidation"),
    iconClass: "gc-ribbon-control-dropdown-datavalidationsmall",
    bigButton: true,
    dropdownMaxWidth: 220,
  },
  // TASK 135: the official's second Data Validation button — same launcher, but only shown
  // while a report sheet is being designed (visibleContext) and guarded by the shared
  // data-validation enable expression.
  dataValidationInReportSheet: {
    title: rc("dataValidationTitle"),
    text: rc("dataValidationText"),
    iconClass: "gc-ribbon-control-dropdown-datavalidationsmall",
    bigButton: "=ribbonHeight>toolbarHeight",
    direction: '=IF(ribbonHeight<toolbarHeight,"horizontal","vertical")',
    enableContext:
      "!IsActualProtected && AllowDataValidation && !ChartSelected && !ShapeSelected && !FloatingObjectSelected && !pictureSelected && !SlicerSelected && !SelectedOrEditComments",
    visibleContext: "reportSheetIsDesignModel",
  },
  dropdownDataValidation: {
    text: rc("dropdownDataValidation"),
    title: rc("dropdownDataValidation"),
    iconClass: "gc-ribbon-control-dropdown-datavalidationsmall",
  },
  circleInvalidDataCommand: {
    text: rc("circleInvalidDataCommand"),
    title: rc("circleInvalidDataCommand"),
  },
  clearInvalidCircles: {
    text: rc("clearInvalidCircles"),
    title: rc("clearInvalidCircles"),
  },
  removeDuplicates: {
    text: rc("removeDuplicates"),
    title: rc("removeDuplicates"),
    iconClass: "ribbon-button-remove-duplicates",
    bigButton: true,
    maxWidth: 70,
  },
  group: {
    text: rc("group"),
    title: rc("group"),
    iconClass: "ribbon-button-innerGroup",
    dropdownMaxWidth: 190,
  },
  innerGroup: {
    text: rc("innerGroupText"),
    title: rc("innerGroup"),
    iconClass: "ribbon-button-innerGroup",
  },
  autoOutline: { text: rc("autoOutline"), title: rc("autoOutline") },
  ungroup: {
    text: rc("ungroup"),
    title: rc("ungroup"),
    iconClass: "ribbon-button-innerUngroup",
    dropdownMaxWidth: 190,
  },
  innerUngroup: {
    text: rc("innerUngroupText"),
    title: rc("innerUngroup"),
    iconClass: "ribbon-button-innerUngroup",
  },
  clearOutline: { text: rc("clearOutline"), title: rc("clearOutline") },
  subtotal: {
    maxWidth: 79.05,
    text: rc("subtotal"),
    title: rc("subtotal"),
    iconClass: "ribbon-button-subtotal",
  },
  showDetail: {
    title: rc("showDetail"),
    iconClass: "ribbon-button-showdetail",
  },
  hideDetail: {
    title: rc("hideDetail"),
    iconClass: "ribbon-button-hidedetail",
  },
  whatIfAnalysis: {
    text: rc("whatIfAnalysisText"),
    title: rc("whatIfAnalysis"),
    iconClass: "ribbon-button-whatIfAnalysis",
    bigButton: true,
    dropdownMaxWidth: 200,
  },
  showScenarioPanel: {
    text: rc("showScenarioPanelText"),
    title: rc("showScenarioPanel"),
  },
  goalSeek: { text: rc("goalSeekText"), title: rc("goalSeek") },
  dataTable: { text: rc("dataTableText"), title: rc("dataTable") },

  NewThreadedComment: {
    text: rc("NewThreadedCommentText"),
    title: rc("NewThreadedComment"),
    iconClass: "ribbon-button-review-newThreadedComment",
    bigButton: true,
    maxWidth: 50,
  },
  DeleteThreadedComment: {
    text: rc("DeleteThreadedCommentText"),
    title: rc("DeleteThreadedComment"),
    iconClass: "ribbon-button-review-deleteThreadedComment",
    bigButton: true,
    maxWidth: 50,
  },
  PreviousThreadedComment: {
    text: rc("PreviousThreadedCommentText"),
    title: rc("PreviousThreadedComment"),
    iconClass: "ribbon-button-review-previousThreadedComment",
    bigButton: true,
    maxWidth: 50,
  },
  NextThreadedComment: {
    text: rc("NextThreadedCommentText"),
    title: rc("NextThreadedComment"),
    iconClass: "ribbon-button-review-nextThreadedComment",
    bigButton: true,
    maxWidth: 50,
  },
  ShowThreadedComments: {
    text: rc("ShowThreadedCommentsText"),
    title: rc("ShowThreadedComments"),
    iconClass: "ribbon-button-review-showThreadedComments",
    bigButton: true,
    maxWidth: 50,
  },

  showHideRowHeader: {
    maxWidth: 98.7,
    text: rc("showHideRowHeaderText"),
    title: rc("showHideRowHeader"),
    type: "checkbox",
  },
  showHideColumnHeader: {
    text: rc("showHideColumnHeaderText"),
    title: rc("showHideColumnHeader"),
    type: "checkbox",
  },
  showHideVGridLine: {
    maxWidth: 122.05,
    text: rc("showHideVGridLineText"),
    title: rc("showHideVGridLine"),
    type: "checkbox",
  },
  showHideHGridLine: {
    text: rc("showHideHGridLineText"),
    title: rc("showHideHGridLine"),
    type: "checkbox",
  },
  showHideTabStrip: {
    text: rc("showHideTabStripText"),
    title: rc("showHideTabStrip"),
    type: "checkbox",
  },
  showHideNewTab: {
    maxWidth: 78.48,
    text: rc("showHideNewTabText"),
    title: rc("showHideNewTab"),
    type: "checkbox",
  },
  focusCell: {
    text: rc("focusCellText"),
    title: rcT("focusCellTip"),
    type: "RibbonList",
    iconClass: "ribbon-button-focuscell",
    bigButton: true,
    dropdownMaxWidth: 190,
  },
  // Trial row shows a checkbox-style toggle glyph (ribbon-button-focuscell-unchecked in the trial DOM).
  focusCellMenuItem: {
    text: rc("focusCellMenuItem"),
    title: rc("focusCellMenuItem"),
    iconClass: "ribbon-button-focuscell",
  },
  // TASK 135: official registry shape — the ribbon button is a plain dropdown container
  // (no type/execute); the palette itself is the `focusCellColorPicker` child command.
  focusCellColor: {
    text: rc("focusCellColor"),
    tip: rc("focusCellColorTip"),
    iconClass: "ribbon-button-focuscellcolor",
  },
  focusCellColorPicker: {
    text: rc("focusCellColor"),
    tip: rc("focusCellColorTip"),
    type: "colorPicker",
    iconClass: "ribbon-button-focuscellcolor",
    direction: "horizontal",
    showNoColor: false,
    showMoreColor: true,
    renderPaletteOnly: true,
  },
  focusCellShowAutoHighlight: {
    text: rc("focusCellShowAutoHighlight"),
    title: rc("focusCellShowAutoHighlight"),
  },
  zoom: {
    text: rc("zoom"),
    title: rc("zoom"),
    iconClass: "ribbon-button-zoom",
    bigButton: true,
    maxWidth: 50,
  },
  zoomDefault: {
    text: rc("zoomDefault"),
    title: rc("zoomDefault"),
    iconClass: "ribbon-button-zoomdefault",
    bigButton: true,
    maxWidth: 50,
  },
  zoomSelection: {
    text: rc("zoomSelection"),
    title: rc("zoomSelection"),
    iconClass: "ribbon-button-zoomtoselection",
    bigButton: true,
    maxWidth: 70,
  },
  viewportFreezePanes: {
    text: rc("viewportFreezePanes"),
    title: rc("viewportFreezePanes"),
    iconClass: "ribbon-button-freezepane",
    bigButton: true,
    dropdownMaxWidth: 200,
  },
  freezePanes: { text: rc("freezePanes"), title: rc("freezePanes") },
  freezeTopRow: { text: rc("freezeTopRow"), title: rc("freezeTopRow") },
  freezeFirstColumn: {
    text: rc("freezeFirstColumn"),
    title: rc("freezeFirstColumn"),
  },
  freezeBottomRow: {
    text: rc("freezeBottomRow"),
    title: rc("freezeBottomRow"),
  },
  freezeLastColumn: {
    text: rc("freezeLastColumn"),
    title: rc("freezeLastColumn"),
  },
  unfreezePanes: {
    text: rc("unfreezePanes"),
    title: rc("unfreezePanes"),
    iconClass: "ribbon-button-unfreezepane",
    bigButton: true,
    maxWidth: 70,
  },
  selectionPaneButton: {
    text: rc("selectionPaneButtonText"),
    title: rc("selectionPaneButton"),
    type: "checkbox",
    iconClass: "gc-designer-selection-pane-ribbon",
    bigButton: true,
  },
  commandPaletteButton: {
    text: rc("commandPaletteButtonText"),
    title: rc("commandPaletteButton"),
    iconClass: "ribbon-button-command-palette",
    bigButton: true,
    maxWidth: 70,
  },

  // Data Binding (template design mode) and Picture placement: labels transcribed from the
  // trial UI (TASK 51) — keep the trial's exact spelling (BindingPath, AutoGenerateLabel).
  loadSchema: {
    text: rc("loadSchema"),
    title: rc("loadSchema"),
    iconClass: "ribbon-button-load-schema",
  },
  saveSchema: {
    text: rc("saveSchema"),
    title: rc("saveSchema"),
    iconClass: "ribbon-button-save-schema",
  },
  clearBindingPath: {
    text: rc("clearBindingPath"),
    title: rc("clearBindingPath"),
    iconClass: "ribbon-button-clear-bindingpath",
  },
  autoGenerateLabel: {
    text: rc("autoGenerateLabel"),
    title: rc("autoGenerateLabel"),
    iconClass: "ribbon-checkbox-unchecked",
    type: "checkbox",
  },
  bindDataManager: {
    text: rc("bindDataManager"),
    title: rc("bindDataManager"),
    iconClass: "ribbon-button-bind-datamanager",
  },
  placeInCells: {
    text: rc("placeInCells"),
    title: rc("placeInCells"),
    iconClass: "ribbon-button-place-in-cells",
  },
  placeOverCells: {
    text: rc("placeOverCells"),
    title: rc("placeOverCells"),
    iconClass: "ribbon-button-place-over-cells",
  },

  spreadSettingGeneral: {
    text: rc("spreadSettingGeneralText"),
    title: rc("spreadSettingGeneral"),
    iconClass: "ribbon-button-spreadgeneral",
    bigButton: true,
    maxWidth: 54.703125,
  },
  spreadSettingScrollBar: {
    maxWidth: 92.69,
    text: rc("spreadSettingScrollBar"),
    title: rc("spreadSettingScrollBar"),
    iconClass: "ribbon-button-scrollbars",
  },
  spreadSettingCalculation: {
    maxWidth: 97.38,
    text: rc("spreadSettingCalculation"),
    title: rc("spreadSettingCalculation"),
    iconClass: "ribbon-button-calculation",
  },
  spreadSettingTabStrip: {
    maxWidth: 85.36,
    text: rc("spreadSettingTabStrip"),
    title: rc("spreadSettingTabStrip"),
    iconClass: "ribbon-button-tabstrip",
  },
  sheetSettingGeneral: {
    text: rc("sheetSettingGeneralText"),
    title: rc("sheetSettingGeneral"),
    iconClass: "ribbon-button-sheetgeneral",
    bigButton: true,
    maxWidth: 54.703125,
  },
  sheetSettingGridLine: {
    maxWidth: 89.36,
    text: rc("sheetSettingGridLine"),
    title: rc("sheetSettingGridLine"),
    iconClass: "ribbon-button-gridlines",
  },
  sheetSettingHeaders: {
    maxWidth: 83.36,
    text: rc("sheetSettingHeaders"),
    title: rc("sheetSettingHeaders"),
    iconClass: "ribbon-button-headers",
  },
};

const chartTypeRes = (key: string): string =>
  `\${res.ribbon.insert.chartTypes.${key}}`;
for (const name of [
  "clusteredColumnChart",
  "stackedColumnChart",
  "stackedColumn100Chart",
  "clusteredBarChart",
  "stackedBarChart",
  "stackedBar100Chart",
  "treemapChart",
  "sunburstChart",
  "waterfallChart",
  "funnelChart",
  "stockHLCChart",
  "stockOHLCChart",
  "stockVHLCChart",
  "stockVOHLCChart",
  "radarChart",
  "radarWithMarkersChart",
  "filledRadarChart",
  "lineChart",
  "lineStackedChart",
  "lineStacked100Chart",
  "lineMarkersChart",
  "lineMarkersStackedChart",
  "lineMarkersStacked100Chart",
  "areaChart",
  "areaStackedChart",
  "areaStacked100Chart",
  "pieChart",
  "doughnutChart",
  "comboChartColumnAndLine",
  "comboChartColumnAndArea",
  "comboChartColumnAndLineAxis",
  "scatterChart",
  "scatterSmoothMarkersChart",
  "scatterSmoothChart",
  "scatterStraightMarkersChart",
  "scatterStraightChart",
  "bubbleChart",
]) {
  // TASK 60 item 2: the trial names each preview through resources ("Clustered Column",
  // "High-Low-Close", ...); never a humanised config key.
  tabSpecs[name] = {
    title: chartTypeRes(name),
    iconClass: "ribbon-button-chart",
  };
}
/* TASK 75: the gallery group captions are real entries of the trial's command registry
 * (`getCommand('areaChartGroup')` answers); register the same labels. */
for (const name of [
  "areaChartGroup",
  "barChartGroup",
  "bubbleChartGroup",
  "columnChartGroup",
  "comboChartGroup",
  "doughnutChartGroup",
  "funnelChartGroup",
  "lineChartGroup",
  "pieChartGroup",
  "radarChartGroup",
  "scatterChartGroup",
  "stockChartGroup",
  "sunburstChartGroup",
  "treemapChartGroup",
  "waterfallChartGroup",
  "barSparklineGroup",
  "calendarSparklineGroup",
  "lineSparklineGroup",
  "otherSparklineGroup",
  "pieSparklineGroup",
  "scatterSparklineGroup",
  "pivotTableOptionsList",
]) {
  tabSpecs[name] = { title: rc(name) };
}
tabSpecs.pivotTableStyleListContent = {
  title: rc("pivotTableStyleListContent"),
  type: "listContent",
};
for (const name of [
  "sparklinesLineSparkline",
  "sparklinesAreaSparkline",
  "sparklinesColumnSparkline",
  "sparklinesWinLossSparkline",
  "sparklinesStackedSparkline",
  "sparklinesCascadeSparkline",
  "sparklinesParetoSparkline",
  "sparklinesHBarSparkline",
  "sparklinesVBarSparkline",
  "sparklinesHistogramSparkline",
  "sparklinesPieSparkline",
  "sparklinesScatterSparkline",
  "sparklinesSpreadsSparkline",
  "sparklinesMonthSparkline",
  "sparklinesYearSparkline",
  "sparklinesBoxPlotSparkline",
  "sparklinesBulletSparkline",
  "sparklinesVarianceSparkline",
  "sparklinesRangeBlockSparkline",
  "sparklinesGaugeKPISparkline",
  "sparklineImageSparkline",
  "sparklinesLollipopVarianceSparkline",
  "sparklinesProgressSparkline",
]) {
  tabSpecs[name] = {
    text: rc(name),
    title: rc(name),
    iconClass: "ribbon-button-sparklines",
  };
}
// TASK 135: insertShapeRectangle/../insertFormControlList were our invention — the official
// has no such command names; the galleries drive the shape/form-control draw tools directly.
for (const [commandName, spec] of Object.entries(tabSpecs))
  specs[commandName] = spec;
// PivotTable UI commands (TASK 47): insert button, contextual Analyze/Design tabs.
for (const [commandName, spec] of Object.entries(pivotCommandSpecs))
  specs[commandName] = spec;
// TASK 74: Table Design / Chart Design / Sparkline commands and the re-grouped
// Shape Format tab's command ids (insertShapeList, shapeCommandGroup, ...).
for (const [commandName, spec] of Object.entries(contextualCommandSpecs))
  specs[commandName] = spec;
for (const [commandName, spec] of Object.entries(shapeDesignCommandSpecs))
  specs[commandName] = spec;
