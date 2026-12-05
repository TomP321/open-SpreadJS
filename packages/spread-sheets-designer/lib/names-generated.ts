// Generated from the public designer runtime API surface (names and string values).
// These are the API contract, not implementation source.

/**
 * Catalogo degli identificativi dei comandi, da usare nella configurazione e nel dispatch.
 * La presenza di un nome non garantisce che il comando sia implementato.
 * @example
 * designer.executeCommand(CommandNames.FontWeight);
 */
export class CommandNames {
  static PictureAltText: string = 'pictureAltText';
  static Ratings: string = 'ratings';
  static Indicators: string = 'indicators';
  static Shapes: string = 'shapes';
  static Directional: string = 'directional';
  static SolidFill: string = 'solidFill';
  static GradientFill: string = 'gradientFill';
  static ClearCellType: string = 'clearCellType';
  static WorkflowList: string = 'workflowList';
  static MultiColumnPicker: string = 'multiColumnPicker';
  static ButtonListCellType: string = 'buttonListCellType';
  static RadioListCellType: string = 'radioListCellType';
  static CheckboxListCellType: string = 'checkboxListCellType';
  static HyperlinkCellType: string = 'hyperlinkCellType';
  static ComboBoxCellType: string = 'comboBoxCellType';
  static DiagonalCellType: string = 'diagonalCellType';
  static FileUploadCellType: string = 'fileUploadCellType';
  static DataObjectCellType: string = 'dataObjectCellType';
  static CheckboxCellType: string = 'checkboxCellType';
  static RangeTemplateCellType: string = 'rangeTemplateCellType';
  static RibbonButtonButtonCellType: string = 'ribbonButtonButtonCellType';
  static ClearCellDropdown: string = 'clearCellDropdown';
  static TimePickerCellType: string = 'timePickerCellType';
  static SliderCellType: string = 'sliderCellType';
  static MonthPickerCellType: string = 'monthPickerCellType';
  static ListCellType: string = 'listCellType';
  static DateTimePickerCellType: string = 'dateTimePickerCellType';
  static ColorPickerCellType: string = 'colorPickerCellType';
  static CalculatorCellType: string = 'calculatorCellType';
  static ClearRules: string = 'clearRules';
  static ClearSelectedSparkline: string = 'clearSelectedSparkline';
  static ClearSelectedSparklineGroups: string = 'clearSelectedSparklineGroups';
  static Axes: string = 'axes';
  static DataBar: string = 'dataBar';
  static ColorScalesList: string = 'colorScalesList';
  static ColorScalesList2: string = 'colorScalesList2';
  static HighlightCellsRules: string = 'highlightCellsRules';
  static TopBottomRules: string = 'topBottomRules';
  static IconSetList: string = 'iconSetList';
  static AxisTitles: string = 'axisTitles';
  static ChartTitle: string = 'chartTitle';
  static ErrorBars: string = 'errorBars';
  static GridLines: string = 'gridLines';
  static DataLabels: string = 'dataLabels';
  static Legend: string = 'legend';
  static Trendline: string = 'trendline';
  static FreezeLastColumn: string = 'freezeLastColumn';
  static FreezeBottomRow: string = 'freezeBottomRow';
  static FreezeFirstColumn: string = 'freezeFirstColumn';
  static FreezeTopRow: string = 'freezeTopRow';
  static FreezePanes: string = 'freezePanes';
  static ShapeLeftRotate: string = 'shapeLeftRotate';
  static ShapeRightRotate: string = 'shapeRightRotate90';
  static ShapeUnGroup: string = 'shapeUnGroup';
  static ShapeGroup: string = 'shapeGroup';
  static ShapeAlignLeft: string = 'shapeAlignLeft';
  static ShapeAlignCenter: string = 'shapeAlignCenter';
  static ShapeAlignRight: string = 'shapeAlignRight';
  static ShapeAlignTop: string = 'shapeAlignTop';
  static ShapeAlignMiddle: string = 'shapeAlignMiddle';
  static ShapeAlignBottom: string = 'shapeAlignBottom';
  static ShapeHorizontalDistribute: string = 'shapeHorizontalDistribute';
  static ShapeVerticalDistribute: string = 'shapeShapeVerticalDistribute';
  static ShapeSnapToGrid: string = 'shapeSnapToGrid';
  static UnShapeSnapToGrid: string = 'unShapeSnapToGrid';
  static ShapeSnapToShape: string = 'shapeSnapToShape';
  static UnShapeSnapToShape: string = 'unShapeSnapToShape';
  static ChangePictureTransparency: string = 'changePictureTransparency';
  static ChangePictureCorrections: string = 'changePictureCorrections';
  static ChangePictureColor: string = 'changePictureColor';
  static ChangePicture: string = 'changePicture';
  static ResetPicture: string = 'resetPicture';
  static ResetPictureOnly: string = 'resetPictureOnly';
  static ResetPictureAndSize: string = 'resetPictureAndSize';
  static PicturePlaceInCell: string = 'picturePlaceInCell';
  static PictureShapeCrop: string = 'pictureShapeCrop';
  static NumberFormat: string = 'numberFormat';
  static TextFormat: string = 'textFormat';
  static ScientificFormat: string = 'scientificFormat';
  static FractionFormat: string = 'fractionFormat';
  static PercentageFormat: string = 'percentageFormat';
  static TimeFormat: string = 'timeFormat';
  static LongDateformat: string = 'longDateformat';
  static ShortDateFormat: string = 'shortDateFormat';
  static AccountingFormat: string = 'accountingFormat';
  static CurrencyFormat: string = 'currencyFormat';
  static FormatMore: string = 'formatMore';
  static FormatGeneral: string = 'formatGeneral';
  static MoreBorder: string = 'moreBorder';
  static TopDoubleBottomBorder: string = 'topDoubleBottomBorder';
  static TopThickBottomBorder: string = 'topThickBottomBorder';
  static TopBottomBorder: string = 'topBottomBorder';
  static ThickBottomBorder: string = 'thickBottomBorder';
  static BottomDoubleBorder: string = 'bottomDoubleBorder';
  static ThickBoxBorder: string = 'thickBoxBorder';
  static OutsideBorder: string = 'outsideBorder';
  static AllBorder: string = 'allBorder';
  static NoBorder: string = 'noBorder';
  static RightBorder: string = 'rightBorder';
  static LeftBorder: string = 'leftBorder';
  static TopBorder: string = 'topBorder';
  static BottomBorder: string = 'bottomBorder';
  static ClearAll: string = 'clearAll';
  static ClearFormat: string = 'clearFormat';
  static ClearContent: string = 'clearContent';
  static ClearComments: string = 'clearComments';
  static AutoSumMax: string = 'max';
  static AutoSumMin: string = 'min';
  static AutoSumCountNumber: string = 'countNumbers';
  static AutoSumAverage: string = 'average';
  static FindDialogFind: string = 'find';
  static FindDialogFindWithQuery: string = 'findWithQuery';
  static FindDialogReplace: string = 'replace';
  static FindDialogGoto: string = 'goto';
  static FindDialogGotoSpecial: string = 'gotoSpecial';
  static FillDown: string = 'down';
  static FillSeries: string = 'series';
  static FillRight: string = 'right';
  static FillUp: string = 'up';
  static FillLeft: string = 'left';
  static OrientationAngleClockwise: string = 'angleClockwise';
  static OrientationFormatCellAlignment: string = 'formatCellAlignment';
  static OrientationRotateTextDown: string = 'rotateTextDown';
  static OrientationVerticalText: string = 'verticalText';
  static OrientationRotateTextUp: string = 'rotateTextUp';
  static OrientationAngleCounterclockwise: string = 'angleCounterclockwise';
  static TableToRange: string = 'contextMenuTableToRange';
  static TableConvertFromDataTable: string = 'TableConvertFromDataTable';
  static TableConvertToDataTable: string = 'TableConvertToDataTable';
  static TableTotalRow: string = 'totalsRow';
  static CustomSort: string = 'customSort';
  static SortZtoA: string = 'gc.spread.contextMenu.sortDescend';
  static ContextMenuSortZtoA: string = 'contextMenuSortDescend';
  static SortAtoZ: string = 'gc.spread.contextMenu.sortAscend';
  static ContextMenuSortAtoZ: string = 'contextMenuSortAscend';
  static ComboChartPanel: string = 'comboChartPanel';
  static TreeMapChartPanel: string = 'treeMapChartPanel';
  static FunnelChartPanel: string = 'funnelChartPanel';
  static WaterfallChartPanel: string = 'waterfallChartPanel';
  static SunburstChartPanel: string = 'sunburstChartPanel';
  static RadarChartPanel: string = 'radarChartPanel';
  static StockChartPanel: string = 'stockChartPanel';
  static ScatterChartPanel: string = 'scatterChartPanel';
  static AreaChartPanel: string = 'areaChartPanel';
  static BarChartPanel: string = 'barChartPanel';
  static PieChartPanel: string = 'pieChartPanel';
  static LineChartPanel: string = 'lineChartPanel';
  static ColumnChartPanel: string = 'columnChartPanel';
  static ShapePanel: string = 'shapePanel';
  static FormulaEditorPanel: string = 'formulaEditorPanel';
  static FileMenuPanel: string = 'fileMenuPanel';
  static StatusBarPanel: string = 'statusBarPanel';
  static FieldListTreePanel: string = 'fieldListTreePanel';
  static ChartAltTextPanel: string = 'chartAltTextPanel';
  static ShapeAltTextPanel: string = 'shapeAltTextPanel';
  static FormulaBarPanel: string = 'formulaBarPanel';
  static PasteAll: string = 'pasteAll';
  static ConditionFormat: string = 'conditionFormat';
  static ValuesAndFormatting: string = 'pasteValuesAndFormatting';
  static ChangeColors: string = 'changeColors';
  static ChangeColorsListContent: string = 'changeColorsListContent';
  static QuickLayout: string = 'quickLayout';
  static QuickLayoutListContent: string = 'quickLayoutListContent';
  static AddChartElement: string = 'addChartElement';
  static CellStyles: string = 'cellStyles';
  static CellStylesListContent: string = 'cellStylesListContent';
  static NamedCellTemplates: string = 'namedCellTemplates';
  static NamedCellTemplatesListContent: string =
    'namedCellTemplatesListContent';
  static CreateNamedCellTemplate: string = 'createNamedCellTemplate';
  static PasteValues: string = 'pasteValues';
  static ChangeShapeStyle: string = 'changeShapeStyle';
  static FormulaSparklineSetting: string = 'formulaSparklineSetting';
  static DeleteDialog: string = 'deleteDialog';
  static BarCodeSetting: string = 'barCodeSetting';
  static ChartStyles: string = 'chartStyle';
  static ChartStylesListContent: string = 'chartStylesListContent';
  static PasteFormatting: string = 'pasteFormatting';
  static PasteFormulas: string = 'pasteFormulas';
  static FormulasAndFormatting: string = 'pasteFormulasAndFormatting';
  static FileMenuButton: string = 'fileMenuButton';
  static Active: string = 'active';
  static Open: string = 'open';
  static Redo: string = 'redo';
  static Reset: string = 'reset';
  static Save: string = 'save';
  static Undo: string = 'undo';
  static TableDeleteColumns: string = 'tableDeleteColumnsForContextMenu';
  static TableDeleteRows: string = 'tableDeleteRowsForContextMenu';
  static TableDeleteEntireSheetRows: string =
    'gc.spread.contextMenu.deleteEntireSheetRows';
  static TableInsertColumnsLeft: string =
    'tableInsertColumnsLeftForContextMenu';
  static TableInsertRowAbove: string = 'tableInsertRowsAboveForContextMenu';
  static TableInsertEntireSheetRows: string =
    'gc.spread.contextMenu.insertEntireSheetRows';
  static TableInsertColumnsRight: string =
    'tableInsertColumnsRightForContextMenu';
  static TableInsertRowsBelow: string = 'tableInsertRowsBelowForContextMenu';
  static ContextMenuChangeChartType: string = 'changeChartTypeDialog';
  static FloatingObjectCopy: string = 'floatingObjectCopy';
  static FloatingObjectCut: string = 'floatingObjectCut';
  static FormatChart: string = 'formatChart';
  static ContextMenuMoveChart: string = 'moveChartDialog';
  static ChartAltText: string = 'chartAltText';
  static ShapeAltText: string = 'shapeAltText';
  static ResetChartColor: string = 'resetChartColor';
  static SelectChartData: string = 'selectChartDataDialog';
  static ColumnHeaders: string = 'columnHeaders';
  static ColTag: string = 'colTag';
  static DeleteColumns: string = 'gc.spread.contextMenu.deleteColumns';
  static HideColumns: string = 'gc.spread.contextMenu.hideColumns';
  static InsertColumns: string = 'gc.spread.contextMenu.insertColumns';
  static UnhideColumns: string = 'gc.spread.contextMenu.unhideColumns';
  static InsertDialog: string = 'insertDialog';
  static DesignerMoreFunctions: string = 'designerMoreFunctions';
  static DeleteRows: string = 'gc.spread.contextMenu.deleteRows';
  static HideRows: string = 'gc.spread.contextMenu.hideRows';
  static InsertRows: string = 'gc.spread.contextMenu.insertRows';
  static RowHeaders: string = 'rowHeaders';
  static RowTag: string = 'rowTag';
  static UnhideRows: string = 'gc.spread.contextMenu.unhideRows';
  static CopyShapes: string = 'contextMenuCopyShapes';
  static CutShapes: string = 'contextMenuCutShapes';
  static FormatShapes: string = 'formatShapes';
  static PasteShapes: string = 'pasteShapes';
  static DeleteSheet: string = 'gc.spread.contextMenu.deleteSheet';
  static InsertSheet: string = 'gc.spread.contextMenu.insertSheet';
  static StartEditSheetName: string = 'startEditSheetName';
  static HideSheet: string = 'gc.spread.contextMenu.hideSheet';
  static ProtectSheet: string = 'protectSheet';
  static SheetTag: string = 'sheetTag';
  static ShowTabColor: string = 'showTabColor';
  static UnhideSheet: string = 'contextMenuUnhideSheet';
  static UnprotectSheet: string = 'unprotectSheet';
  static TableDelete: string = 'tableDelete';
  static Copy: string = 'gc.spread.contextMenu.copy';
  static TableInsert: string = 'tableInsert';
  static Cut: string = 'gc.spread.contextMenu.cut';
  static SlicerPasteOptions: string = 'slicerPasteOptions';
  static ContextMenuPasteAll: string = 'gc.spread.contextMenu.pasteAll';
  static SlicerProperty: string = 'slicerProperty';
  static RemoveSlicer: string = 'gc.spread.contextMenu.removeSlicer';
  static ContextMenuSlicerSetting: string = 'contextMenuSlicerSetting';
  static SlicerSortAscend: string = 'gc.spread.contextMenu.slicerSortAscend';
  static SlicerSortDescend: string = 'gc.spread.contextMenu.slicerSortDescend';
  static EditCellDropdowns: string = 'editCellDropdowns';
  static Link: string = 'link';
  static EditHyperlink: string = 'editHyperlink';
  static OpenHyperlink: string = 'openHyperlink';
  static RemoveHyperlink: string = 'removeHyperlink';
  static RemoveHyperlinks: string = 'removeHyperlinks';
  static ClearContents: string = 'gc.spread.contextMenu.clearContents';
  static RowHeaderInsertCopiedCells: string =
    'gc.spread.contextMenu.rowHeaderinsertCopiedCells';
  static RowHeaderInsertCutCells: string =
    'gc.spread.contextMenu.rowHeaderinsertCutCells';
  static ColumnHeaderInsertCopiedCells: string =
    'gc.spread.contextMenu.colHeaderinsertCopiedCells';
  static ColumnHeaderInsertCutCells: string =
    'gc.spread.contextMenu.colHeaderinsertCutCells';
  static InsertCopiedCells: string = 'insertCopiedCells';
  static InsertCutCells: string = 'insertCutCells';
  static InsertCopiedCellsShiftCellsRight: string =
    'gc.spread.contextMenu.insertCopiedCellsshiftCellsRight';
  static InsertCopiedCellsShiftCellsDown: string =
    'gc.spread.contextMenu.insertCopiedCellsshiftCellsDown';
  static InsertCutCellsShiftCellsRight: string =
    'gc.spread.contextMenu.insertCutCellsshiftCellsRight';
  static InsertCutCellsShiftCellsDown: string =
    'gc.spread.contextMenu.insertCutCellsshiftCellsDown';
  static ContextMenuCopy: string = 'contextMenuCopy';
  static ContextMenuCut: string = 'contextMenuCut';
  static EditCellType: string = 'editCellType';
  static FormatCells: string = 'formatCells';
  static ContextMenuPaste: string = 'contextMenuPaste';
  static ContextMenuPasteSpecial: string = 'ContextMenuPasteSpecial';
  static DesignerPasteFormatting: string = 'designerPasteFormatting';
  static DesignerPasteAll: string = 'designerPasteAll';
  static DesignerPasteFormula: string = 'pasteFormula';
  static DesignerPasteFormulaFormatting: string = 'pasteFormulaFormatting';
  static DesignerPasteValues: string = 'designerPasteValues';
  static PasteValuesFormatting: string = 'pasteValuesFormatting';
  static CellTag: string = 'cellTag';
  static CellAltText: string = 'cellAltText';
  static DefineName: string = 'defineName';
  static DefaultValue: string = 'defaultValue';
  static DeleteComment: string = 'gc.spread.contextMenu.deleteComment';
  static EditComment: string = 'gc.spread.contextMenu.editComment';
  static Filter: string = 'gc.spread.contextMenu.filter';
  static InsertComment: string = 'gc.spread.contextMenu.insertComment';
  static Sort: string = 'sort';
  static ToggleComment: string = 'gc.spread.contextMenu.toggleComment';
  static Table: string = 'table';
  static InsertFunction: string = 'insertFunction';
  static InsertBarCode: string = 'insertBarCode';
  static InsertHyperLink: string = 'insertHyperLink';
  static InsertChart: string = 'insertChart';
  static InsertCheckbox: string = 'insertCheckbox';
  static InsertDataChart: string = 'insertDataChart';
  static DataChartPanel: string = 'dataChartPanel';
  static InsertPicture: string = 'insertPicture';
  static PlaceInCells: string = 'placeInCells';
  static PlaceOverCells: string = 'placeOverCells';
  static ContextMenuImageRichDataPlaceInCell: string =
    'contextMenuImageRichDataPlaceInCell';
  static ContextMenuImageRichDataPlaceOverCells: string =
    'contextMenuImageRichDataPlaceOverCells';
  static ContextMenuImageRichDataCreateReference: string =
    'contextMenuImageRichDataCreateReference';
  static ContextMenuImageRichDataShowPreview: string =
    'contextMenuImageRichDataShowPreview';
  static ContextMenuImageRichDataViewAltText: string =
    'contextMenuImageRichDataViewAltText';
  static InsertShape: string = 'insertShape';
  static InsertCameraShape: string = 'insertCameraShape';
  static InsertTextBox: string = 'InsertTextBox';
  static InsertFormControlShape: string = 'insertFormControlShape';
  static InsertTable: string = 'insertTable';
  static InsertTableFromDataTable: string = 'insertTableFromDataTable';
  static ChangeShape: string = 'changeShape';
  static InsertShapeList: string = 'insertShapeList';
  static ShapeCommandGroup: string = 'shapeCommandGroup';
  static ShapeCommandAlign: string = 'shapeCommandAlign';
  static ChangeShapeHeight: string = 'shapeSizeHeight';
  static RotateShape: string = 'shapeRotate';
  static ChangeShapeWidth: string = 'shapeSizeWidth';
  static BringShapeForwardGroup: string = 'bringShapeForwardGroup';
  static BringShapeForward: string = 'bringShapeForward';
  static BringShapeToFront: string = 'bringShapeToFront';
  static SendShapeBackwardGroup: string = 'sendShapeBackwardGroup';
  static SendShapeBackward: string = 'sendShapeBackward';
  static SendShapeToBack: string = 'sendShapeToBack';
  static CaptionName: string = 'captionName';
  static TimelineCaptionName: string = 'timelineCaptionName';
  static SlicerSetting: string = 'slicerSetting';
  static ColumnWidth: string = 'columnWidth';
  static ContextMenuOutlineColumn: string = 'contextMenuOutlineColumn';
  static RowHeight: string = 'rowHeight';
  static RichText: string = 'richText';
  static FormatComment: string = 'formatComment';
  static SwitchRowColumn: string = 'switchRowColumn';
  static SelectData: string = 'selectData';
  static MoveChart: string = 'moveChart';
  static ChangeChartType: string = 'changeChartType';
  static DataValidation: string = 'dataValidation';
  static TextToColumn: string = 'textToColumn';
  static RemoveDuplicates: string = 'removeDuplicates';
  static DataValidationList: string = 'dataValidationList';
  static AutoGenerateLabel: string = 'autoGenerateLabel';
  static ClearBindingPath: string = 'clearBindingPath';
  static LoadSchema: string = 'loadSchema';
  static BindDataManager: string = 'bindDataManager';
  static SaveSchema: string = 'saveSchema';
  static DesignMode: string = 'templateDesignMode';
  static TemplateDesignModeInToolBar: string = 'templateDesignModeInToolBar';
  static EditLinks: string = 'editLinks';
  static ClearFilter: string = 'clearFilter';
  static SetFilter: string = 'setFilter';
  static ReapplyFilter: string = 'reapplyFilter';
  static ClearFilterData: string = 'clearFilterData';
  static SetFilterData: string = 'setFilterData';
  static ReapplyFilterData: string = 'reapplyFilterData';
  static SortAZ: string = 'sortAZ';
  static SortZA: string = 'sortZA';
  static SortAZData: string = 'sortAZData';
  static SortZAData: string = 'sortZAData';
  static Group: string = 'group';
  static HideDetail: string = 'hideDetail';
  static IndicatorOutline: string = 'indicatorOutline';
  static ShowDetail: string = 'showDetail';
  static Ungroup: string = 'ungroup';
  static FormulaAutoSum: string = 'formulaAutoSum';
  static FormulaDateTime: string = 'formulaDateTime';
  static FormulaFinancial: string = 'formulaFinancial';
  static LogicalFormula: string = 'logicalFormula';
  static FormulaLookupReference: string = 'formulaLookupReference';
  static FormulaMathTrig: string = 'formulaMathTrig';
  static MoreFunctions: string = 'moreFunctions';
  static FormulaText: string = 'formulaText';
  static NameManager: string = 'nameManager';
  static ShowFormulas: string = 'showFormulas';
  static ShowFormulaEditorPanel: string = 'showFormulaEditorPanel';
  static CalculationOptionsPanel: string = 'calculationOptionsPanel';
  static CalculationOptionAutomatic: string = 'calculationOptionAutomatic';
  static CalculationOptionManual: string = 'calculationOptionManual';
  static CalculationOptionPartial: string = 'calculationOptionPartial';
  static CalculateNow: string = 'calculateNow';
  static CalculateSheet: string = 'calculateSheet';
  static BottomAlign: string = 'bottomAlign';
  static CenterAlign: string = 'centerAlign';
  static IncreaseIndent: string = 'increaseIndent';
  static DecreaseIndent: string = 'decreaseIndent';
  static IndicatorAlignment: string = 'indicatorAlignment';
  static LeftAlign: string = 'leftAlign';
  static Alignment: string = 'alignment';
  static MergeCenter: string = 'mergeCenter';
  static AlignmentMergeList: string = 'alignmentMergeList';
  static MiddleAlign: string = 'middleAlign';
  static RightAlign: string = 'rightAlign';
  static OrientationList: string = 'orientationList';
  static TopAlign: string = 'topAlign';
  static WrapText: string = 'wrapText';
  static CellDropdowns: string = 'cellDropdowns';
  static CellType: string = 'cellType';
  static CellEditors: string = 'cellEditors';
  static EditingAutoSum: string = 'editingAutoSum';
  static EditingAutoSumList: string = 'editingAutoSumList';
  static Clear: string = 'clear';
  static EditingClearAllList: string = 'editingClearAllList';
  static EditingFillDown: string = 'editingFillDown';
  static EditingSortFilter: string = 'editingSortFilter';
  static BackColor: string = 'backColor';
  static BorderBottomNoText: string = 'border';
  static FontDoubleUnderline: string = 'fontDoubleUnderline';
  static FontFamily: string = 'fontFamily';
  static FontItalic: string = 'fontItalic';
  static DecreaseFontsize: string = 'decreaseFontsize';
  static FontSize: string = 'fontSize';
  static IncreaseFontsize: string = 'increaseFontsize';
  static FontUnderline: string = 'fontUnderline';
  static FontWeight: string = 'fontWeight';
  static ForeColor: string = 'foreColor';
  static IndicatorFonts: string = 'indicatorFonts';
  static RibbonCopy: string = 'copy';
  static RibbonCut: string = 'cut';
  static RibbonFormatPainter: string = 'formatPainter';
  static DecreaseDecimal: string = 'decreaseDecimal';
  static FormatComma: string = 'formatComma';
  static FormatPercentage: string = 'formatPercentage';
  static IncreaseDecimal: string = 'increaseDecimal';
  static IndicatorNumbers: string = 'indicatorNumbers';
  static RibbonNumberFormat: string = 'ribbonNumberFormat';
  static FormatTable: string = 'formatTable';
  static FormatTable2: string = 'formatTable2';
  static FormatTableListContent: string = 'formatTableListContent';
  static SheetSettingGeneral: string = 'sheetSettingGeneral';
  static SheetSettingGridLine: string = 'sheetSettingGridLine';
  static SheetSettingHeaders: string = 'sheetSettingHeaders';
  static SpreadSettingCalculation: string = 'spreadSettingCalculation';
  static SpreadSettingGeneral: string = 'spreadSettingGeneral';
  static SpreadSettingScrollBar: string = 'spreadSettingScrollBar';
  static SpreadSettingTabStrip: string = 'spreadSettingTabStrip';
  static SparklinesAreaSparkline: string = 'sparklinesAreaSparkline';
  static SparklinesBoxPlotSparkline: string = 'sparklinesBoxPlotSparkline';
  static SparklinesBulletSparkline: string = 'sparklinesBulletSparkline';
  static SparklinesCascadeSparkline: string = 'sparklinesCascadeSparkline';
  static SparklinesColumnSparkline: string = 'sparklinesColumnSparkline';
  static SparklinesHBarSparkline: string = 'sparklinesHBarSparkline';
  static SparklinesLineSparkline: string = 'sparklinesLineSparkline';
  static SparklinesMonthSparkline: string = 'sparklinesMonthSparkline';
  static SparklinesParetoSparkline: string = 'sparklinesParetoSparkline';
  static SparklinesPieSparkline: string = 'sparklinesPieSparkline';
  static SparklinesScatterSparkline: string = 'sparklinesScatterSparkline';
  static SparklinesSpreadsSparkline: string = 'sparklinesSpreadsSparkline';
  static SparklinesStackedSparkline: string = 'sparklinesStackedSparkline';
  static SparklinesVarianceSparkline: string = 'sparklinesVarianceSparkline';
  static SparklinesLollipopVarianceSparkline: string =
    'sparklinesLollipopVarianceSparkline';
  static SparklinesVBarSparkline: string = 'sparklinesVBarSparkline';
  static SparklinesWinLossSparkline: string = 'sparklinesWinLossSparkline';
  static SparklinesYearSparkline: string = 'sparklinesYearSparkline';
  static SparklinesRangeBlockSparkline: string =
    'sparklinesRangeBlockSparkline';
  static SparklinesGaugeKPISparkline: string = 'sparklinesGaugeKPISparkline';
  static SparklinesHistogramSparkline: string = 'sparklinesHistogramSparkline';
  static SparklinesProgressSparkline: string = 'sparklinesProgressSparkline';
  static SlicerHeight: string = 'slicerHeight';
  static SlicerWidth: string = 'slicerWidth';
  static ColumnCount: string = 'columnCount';
  static ItemHeight: string = 'itemHeight';
  static ClearSparkline: string = 'clearSparkline';
  static ClearSparklineDropdown: string = 'clearSparklineDropdown';
  static SparklineGroup: string = 'sparklineGroup';
  static SparklineUngroup: string = 'sparklineUnGroup';
  static SlicerFormat: string = 'slicerFormat';
  static SlicerFormatListContent: string = 'slicerFormatListContent';
  static SlicerStyleListContent: string = 'slicerStyleListContent';
  static ShowFirstPoint: string = 'showFirstPoint';
  static ShowHighpoint: string = 'showHighpoint';
  static ShowLowPoint: string = 'showLowPoint';
  static ShowLastPoint: string = 'showLastPoint';
  static ShowMarkers: string = 'showMarkers';
  static ShowNegativePoint: string = 'showNegativePoint';
  static ColumnSparkline: string = 'columnSparkline';
  static LineSparkline: string = 'lineSparkline';
  static WinLossSparkline: string = 'winLossSparkline';
  static SparklineColor: string = 'sparklineColor';
  static SparklineMarkerColor: string = 'sparklineMarkerColor';
  static SparklineWeight: string = 'sparklineWeight';
  static TableName: string = 'tableName';
  static TableBindingSource: string = 'tableBindingSource';
  static ResizeTable: string = 'resizeTable';
  static TableStyleOptions: string = 'tableStyleOptions';
  static TableStyleBandedColumns: string = 'tableStyleBandedColumns';
  static TableStyleBandedRows: string = 'tableStyleBandedRows';
  static TableStyleFirstColumn: string = 'tableStyleFirstColumn';
  static TableStyleFilterButton: string = 'tableStyleFilterButton';
  static TableStyleHeaderRow: string = 'tableStyleHeaderRow';
  static TableStyleLastColumn: string = 'tableStyleLastColumn';
  static TableStyleResizeHandler: string = 'tableStyleResizeHandler';
  static TableStyleTotalRow: string = 'tableStyleTotalRow';
  static TableStyleTotalRowList: string = 'tableStyleTotalRowList';
  static ConvertToRange: string = 'convertToRange';
  static ConvertFromDataTable: string = 'ConvertFromDataTable';
  static ConvertToDataTable: string = 'ConvertToDataTable';
  static TableAllowAutoExpand: string = 'tableAllowAutoExpand';
  static ShowHideColumnHeader: string = 'showHideColumnHeader';
  static ShowHideHGridLine: string = 'showHideHGridLine';
  static ShowHideNewTab: string = 'showHideNewTab';
  static ShowHideRowHeader: string = 'showHideRowHeader';
  static ShowHideTabStrip: string = 'showHideTabStrip';
  static ShowHideVGridLine: string = 'showHideVGridLine';
  static FocusCell: string = 'focusCell';
  static FocusCellMenuItem: string = 'focusCellMenuItem';
  static FocusCellColor: string = 'focusCellColor';
  static FocusCellColorPicker: string = 'focusCellColorPicker';
  static FocusCellShowAutoHighlight: string = 'focusCellShowAutoHighlight';
  static Zoom: string = 'zoom';
  static ZoomDefault: string = 'zoomDefault';
  static ZoomSelection: string = 'zoomSelection';
  static UnfreezePanes: string = 'unfreezePanes';
  static ViewportFreezePanes: string = 'viewportFreezePanes';
  static CustomSortEditing: string = 'customSortEditing';
  static CustomSortData: string = 'customSortData';
  static Subtotal: string = 'subtotal';
  static CellsDelete: string = 'cellsDelete';
  static CellsDeleteCell: string = 'deleteCells';
  static CellsDeleteSheetRow: string = 'deleteSheetRows';
  static CellsDeleteSheetColumn: string = 'deleteSheetColumns';
  static CellsDeleteSheet: string = 'deleteSheet';
  static CellsFormat: string = 'cellsFormat';
  static CellsFormatRowHeight: string = 'cellFormatRowHeight';
  static CellsFormatAutoFitRowHeight: string = 'autoFitRowHeight';
  static CellsFormatDefaultHeight: string = 'defaultRowHeight';
  static CellsFormatColumnWidth: string = 'cellFormatColumnWidth';
  static CellsFormatAutoFitColumnWidth: string = 'autoFitColumnWidth';
  static CellsFormatDefaultWidth: string = 'defaultColumnWidth';
  static CellsFormatHideRows: string = 'hideRows';
  static CellsFormatHideColumns: string = 'hideColumns';
  static CellsFormatUnhideRows: string = 'unHideRows';
  static CellsFormatUnhideColumns: string = 'unHideColumns';
  static CellsFormatProtectSheet: string = 'cellFormatProtectSheet';
  static CellsFormatUnprotectSheet: string = 'unProtectSheet';
  static CellsFormatLockCells: string = 'lockCells';
  static CellsFormatUnLockCells: string = 'unLockCells';
  static Headers: string = 'headers';
  static CellsInsert: string = 'cellsInsert';
  static InsertCellsInRibbon: string = 'insertCells';
  static InsertSheetInRibbon: string = 'insertSheet';
  static InsertSheetColumns: string = 'insertSheetColumns';
  static InsertSheetRows: string = 'insertSheetRows';
  static EditingFillDownList: string = 'editingFillDownList';
  static EditingFind: string = 'editingFind';
  static MoreOptions: string = 'moreOptions';
  static Paste: string = 'paste';
  static AddCellState: string = 'addCellState';
  static CellStates: string = 'cellStates';
  static ManageCellState: string = 'manageCellState';
  static InsertSlicer: string = 'insertSlicer';
  static Separator: string = 'separator';
  static ConditionFormatNewRule: string = 'conditionFormatNewRule';
  static ConditionFormatManageRule: string = 'conditionFormatManageRule';
  static TablesheetConditionFormatManageRule: string =
    'tablesheetConditionFormatManageRule';
  static ClearCellRules: string = 'clearCellRules';
  static ClearSheetRules: string = 'clearSheetRules';
  static MoreDataBarRules: string = 'moreDataBarRules';
  static MoreColorScaleRules: string = 'moreColorScaleRules';
  static MoreIconSetRules: string = 'moreIconSetRules';
  static HighlightCellsRulesGreaterThan: string =
    'highlightCellsRulesGreaterThan';
  static HighlightCellsRulesLessThan: string = 'highlightCellsRulesLessThan';
  static HighlightCellsRulesBetween: string = 'highlightCellsRulesBetween';
  static HighlightCellsRulesEqualTo: string = 'highlightCellsRulesEqualTo';
  static HighlightCellsRulesContains: string = 'highlightCellsRulesContains';
  static HighlightCellsRulesDateOccurring: string =
    'highlightCellsRulesDateOccurring';
  static HighlightCellsRulesDuplicateValues: string =
    'highlightCellsRulesDuplicateValues';
  static HighlightCellsMoreRules: string = 'highlightCellsMoreRules';
  static TopBottomRulesTop10: string = 'topBottomRulesTop10';
  static TopBottomRulesTop10Percent: string = 'topBottomRulesTop10Percent';
  static TopBottomRulesBottom10: string = 'topBottomRulesBottom10';
  static TopBottomRulesBottom10Percent: string =
    'topBottomRulesBottom10Percent';
  static TopBottomRulesAboveAverage: string = 'topBottomRulesAboveAverage';
  static TopBottomRulesBelowAverage: string = 'topBottomRulesBelowAverage';
  static TopBottomRulesMoreRules: string = 'topBottomRulesMoreRules';
  static GradientFillBlueDataBar: string = 'gradientFillBlueDataBar';
  static GradientFillGreenDataBar: string = 'gradientFillGreenDataBar';
  static GradientFillRedDataBar: string = 'gradientFillRedDataBar';
  static GradientFillOrangeDataBar: string = 'gradientFillOrangeDataBar';
  static GradientFillLightBlueDataBar: string = 'gradientFillLightBlueDataBar';
  static GradientFillPurpleDataBar: string = 'gradientFillPurpleDataBar';
  static SolidFillBlueDataBar: string = 'solidFillBlueDataBar';
  static SolidFillGreenDataBar: string = 'solidFillGreenDataBar';
  static SolidFillRedDataBar: string = 'solidFillRedDataBar';
  static SolidFillOrangeDataBar: string = 'solidFillOrangeDataBar';
  static SolidFillLightBlueDataBar: string = 'solidFillLightBlueDataBar';
  static SolidFillPurpleDataBar: string = 'solidFillPurpleDataBar';
  static ColorScaleGyr: string = 'colorScaleGyr';
  static ColorScaleRyg: string = 'colorScaleRyg';
  static ColorScaleGwr: string = 'colorScaleGwr';
  static ColorScaleRwg: string = 'colorScaleRwg';
  static ColorScaleBwr: string = 'colorScaleBwr';
  static ColorScaleRwb: string = 'colorScaleRwb';
  static ColorScaleWr: string = 'colorScaleWr';
  static ColorScaleRw: string = 'colorScaleRw';
  static ColorScaleGw: string = 'colorScaleGw';
  static ColorScaleWg: string = 'colorScaleWg';
  static ColorScaleGy: string = 'colorScaleGy';
  static ColorScaleYg: string = 'colorScaleYg';
  static IconSetThreeArrowsColored: string = 'iconSetThreeArrowsColored';
  static IconSetThreeArrowsGray: string = 'iconSetThreeArrowsGray';
  static IconSet3Triangles: string = 'iconSet3Triangles';
  static IconSetFourArrowsGray: string = 'iconSetFourArrowsGray';
  static IconSetFourArrowsColored: string = 'iconSetFourArrowsColored';
  static IconSetFiveArrowsGray: string = 'iconSetFiveArrowsGray';
  static IconSetFiveArrowsColored: string = 'iconSetFiveArrowsColored';
  static IconSetThreeTrafficLightsUnRimmed: string =
    'iconSetThreeTrafficLightsUnRimmed';
  static IconSetThreeTrafficLightsRimmed: string =
    'iconSetThreeTrafficLightsRimmed';
  static IconSetThreeSigns: string = 'iconSetThreeSigns';
  static IconSetFourTrafficLights: string = 'iconSetFourTrafficLights';
  static IconSetFourRedToBlack: string = 'iconSetFourRedToBlack';
  static IconSetThreeSymbolsCircled: string = 'iconSetThreeSymbolsCircled';
  static IconSetThreeSymbolsUnCircled: string = 'iconSetThreeSymbolsUnCircled';
  static IconSetThreeFlags: string = 'iconSetThreeFlags';
  static IconSetThreeStars: string = 'iconSetThreeStars';
  static IconSetFourRatings: string = 'iconSetFourRatings';
  static IconSetFiveQuarters: string = 'iconSetFiveQuarters';
  static IconSetFiveRatings: string = 'iconSetFiveRatings';
  static IconSetFiveBoxes: string = 'iconSetFiveBoxes';
  static CircleInvalidDataCommand: string = 'circleInvalidDataCommand';
  static ClearInvalidCircles: string = 'clearInvalidCircles';
  static DropdownDataValidation: string = 'dropdownDataValidation';
  static MergeCenterButton: string = 'mergeCenterButton';
  static MergeAcross: string = 'mergeAcross';
  static MergeCells: string = 'mergeCells';
  static UnMergeCells: string = 'unMergeCells';
  static ChartAxesPrimaryHorizontal: string = 'axesPrimaryHorizontal';
  static ChartAxesPrimaryVertical: string = 'axesPrimaryVertical';
  static ChartAxesSecondaryVertical: string = 'axesSecondaryVertical';
  static ChartAxesSecondaryHorizontal: string = 'axesSecondaryHorizontal';
  static ChartAxesMoreAxisOption: string = 'axesMoreAxisOption';
  static ChartAxisTitlesPrimaryHorizontal: string =
    'axisTitlesPrimaryHorizontal';
  static ChartAxisTitlesPrimaryVertical: string = 'axisTitlesPrimaryVertical';
  static ChartAxisTitlesSecondaryHorizontal: string =
    'axisTitlesSecondaryHorizontal';
  static ChartAxisTitlesSecondaryVertical: string =
    'axisTitlesSecondaryVertical';
  static ChartAxisTitlesMoreAxisTitlesOption: string =
    'axisTitlesMoreAxisTitlesOption';
  static ChartChartTitleNone: string = 'chartTitleNone';
  static ChartChartTitleAboveChart: string = 'chartTitleAboveChart';
  static ChartChartTitleMoreChartTitleOption: string =
    'chartTitleMoreChartTitleOption';
  static ChartChartErrorBarNone: string = 'errorBarNone';
  static ChartChartErrorBarStandardError: string = 'errorBarStandardError';
  static ChartChartErrorBarPercentage: string = 'errorBarPercentage';
  static ChartChartErrorBarStandardDeviation: string =
    'errorBarStandardDeviation';
  static ChartChartErrorBarMoreOption: string = 'errorBarMoreOption';
  static ChartGridLinesPrimaryMajorHorizontal: string =
    'gridLinesPrimaryMajorHorizontal';
  static ChartGridLinesPrimaryMajorVertical: string =
    'gridLinesPrimaryMajorVertical';
  static ChartGridLinesPrimaryMinorHorizontal: string =
    'gridLinesPrimaryMinorHorizontal';
  static ChartGridLinesPrimaryMinorVertical: string =
    'gridLinesPrimaryMinorVertical';
  static ChartGridLinesSecondaryMajorHorizontal: string =
    'gridLinesSecondaryMajorHorizontal';
  static ChartGridLinesSecondaryMajorVertical: string =
    'gridLinesSecondaryMajorVertical';
  static ChartGridLinesSecondaryMinorHorizontal: string =
    'gridLinesSecondaryMinorHorizontal';
  static ChartGridLinesSecondaryMinorVertical: string =
    'gridLinesSecondaryMinorVertical';
  static ChartGridLinesMoreGridLinesOption: string =
    'gridLinesMoreGridLinesOption';
  static ChartDataLabelsNone: string = 'dataLabelsNone';
  static ChartDataLabelsNoneLineGroup: string = 'dataLabelsNoneLineGroup';
  static ChartDataLabelsNoneScatterGroup: string = 'dataLabelsNoneScatterGroup';
  static ChartDataLabelsNonePieGroup: string = 'dataLabelsNonePieGroup';
  static ChartDataLabelsNoneDoughnutGroup: string =
    'dataLabelsNoneDoughnutGroup';
  static ChartDataLabelsNoneSunburstGroup: string =
    'dataLabelsNoneSunburstGroup';
  static ChartDataLabelsNoneTreeMapGroup: string = 'dataLabelNoneTreeMapGroup';
  static ChartDataLabelsNoneFunnelGroup: string = 'dataLabelsNoneFunnelGroup';
  static ChartDataLabelsCenter: string = 'dataLabelsCenter';
  static ChartDataLabelsCenterLineGroup: string = 'dataLabelsCenterLineGroup';
  static ChartDataLabelsCenterScatterGroup: string =
    'dataLabelsCenterScatterGroup';
  static ChartDataLabelsCenterPieGroup: string = 'dataLabelsCenterPieGroup';
  static ChartDataLabelsCenterSunburstGroup: string =
    'dataLabelsCenterSunburstGroup';
  static ChartDataLabelsCenterFunnelGroup: string =
    'dataLabelsCenterFunnelGroup';
  static ChartDataLabelsInsideEnd: string = 'dataLabelsInsideEnd';
  static ChartDataLabelsInsideBase: string = 'dataLabelsInsideBase';
  static ChartDataLabelsInsideEndPieGroup: string =
    'dataLabelsInsideEndPieGroup';
  static ChartDataLabelsOutsideEnd: string = 'dataLabelsOutsideEnd';
  static ChartDataLabelsOutsideEndPieGroup: string =
    'dataLabelsOutsideEndPieGroup';
  static ChartDataLabelBestFitPieGroup: string = 'dataLabelsBestFitPieGroup';
  static ChartDataLabelsShow: string = 'dataLabelShow';
  static ChartDataLabelsAboveGroup: string = 'dataLabelsAboveGroup';
  static ChartDataLabelsBelowGroup: string = 'dataLabelsBelowGroup';
  static ChartDataLabelsRightGroup: string = 'dataLabelsRightGroup';
  static ChartDataLabelsLeftGroup: string = 'dataLabelsLeftGroup';
  static ChartDataLabelsMoreDataLabelsOption: string =
    'dataLabelsMoreDataLabelsOption';
  static ChartLegendNone: string = 'legendNone';
  static ChartLegendRight: string = 'legendRight';
  static ChartLegendTop: string = 'legendTop';
  static ChartLegendLeft: string = 'legendLeft';
  static ChartLegendBottom: string = 'legendBottom';
  static ChartLegendMoreLegendOption: string = 'legendMoreLegendOption';
  static ChartTrendlineNone: string = 'trendlineNone';
  static ChartTrendlineLinear: string = 'trendlineLinear';
  static ChartTrendlineExponential: string = 'trendlineExponential';
  static ChartTrendlineLinearForecast: string = 'trendlineLinearForecast';
  static ChartTrendlineMovingAverage: string = 'trendlineMovingAverage';
  static ChartTrendlineMoreOptions: string = 'trendlineMoreOption';
  static ClearTableStyle: string = 'clearTableStyle';
  static NewTableStyle: string = 'newTableStyle';
  static NewSlicerStyle: string = 'newSlicerStyle';
  static NewCellStyle: string = 'newCellStyle';
  static PictureAltTextPanel: string = 'pictureAltTextPanel';
  static ImageRichDataAltTextPanel: string = 'imageRichDataAltTextPanel';
  static ImageRichDataSmartTag: string = 'imageRichDataSmartTag';
  static ImageRichDataPreviewPanel: string = 'imageRichDataPreviewPanel';
  static PictureShapeSmartTag: string = 'pictureShapeSmartTag';
  static CtxGroupShape: string = 'groupShape';
  static CtxBringShapeForwardGroup: string = 'ctxBringShapeForwardGroup';
  static CtxSendShapeBackwardGroup: string = 'ctxSendShapeBackwardGroup';
  static CtxCropPicture: string = 'ctxCropPicture';
  static CtxPicturePlaceInCell: string = 'ctxPicturePlaceInCell';
  static CtxResetPicture: string = 'ctxResetPicture';
  static CtxChangePicture: string = 'ctxChangePicture';
  static CtxPictureViewAltText: string = 'ctxPictureViewAltText';
  static ShapeLink: string = 'shapeLink';
  static EditShapeHyperlink: string = 'editShapeHyperlink';
  static SaveAsPicture: string = 'saveAsPicture';
  static OpenShapeHyperlink: string = 'openShapeHyperlink';
  static RemoveShapeHyperlink: string = 'removeShapeHyperlink';
  static EditShapeText: string = 'editShapeText';
  static UndoList: string = 'undoList';
  static RedoList: string = 'redoList';
  static undoAndRedoList: string = 'undoAndRedoList';
  static FunctionImageSparkline: string = 'sparklineImageSparkline';
  static PivotTableName: string = 'pivotTableName';
  static PivotTableOptions: string = 'pivotTableOptions';
  static PivotTableOptionsSub: string = 'pivotTableOptionsSub';
  static PivotTableContextMenuOptions: string = 'pivotTableContextMenuOptions';
  static PivotTableOptionsList: string = 'pivotTableOptionsList';
  static PivotTableShowReportFilterPages: string =
    'pivotTableShowReportFilterPages';
  static PivotTableActiveField: string = 'pivotTableActiveField';
  static PivotTableFieldSetting: string = 'pivotTableFieldSetting';
  static PivotTableExpandField: string = 'pivotTableExpandField';
  static PivotTableCollapseField: string = 'pivotTableCollapseField';
  static PivotTableGroupSelection: string = 'pivotTableGroupSelection';
  static PivotTableUnGroup: string = 'pivotTableUnGroup';
  static PivotTableContextMenuUnGroup: string = 'pivotTableContextMenuUnGroup';
  static PivotTableGroupField: string = 'pivotTableGroupField';
  static PivotTableRefresh: string = 'pivotRefresh';
  static PivotTableRibbonRefresh: string = 'pivotRibbonRefresh';
  static PivotTableSort: string = 'pivotSort';
  static PivotTableSortAToZ: string = 'pivotSortAToZ';
  static PivotTableSortZToA: string = 'pivotTableSortZToA';
  static PivotTableRemoveField: string = 'removeField';
  static PivotTableRemoveGrandTotal: string = 'removePivotGrandTotal';
  static PivotTableSummarizeValuesBy: string = 'updatePivotValueFieldCmd';
  static PivotTableSummarizeValuesBySum: string =
    'pivotTableSummarizeValuesBySum';
  static PivotTableSummarizeValuesByCount: string =
    'pivotTableSummarizeValuesByCount';
  static PivotTableSummarizeValuesByAverage: string =
    'pivotTableSummarizeValuesByAverage';
  static PivotTableSummarizeValuesByMax: string =
    'pivotTableSummarizeValuesByMax';
  static PivotTableSummarizeValuesByMin: string =
    'pivotTableSummarizeValuesByMin';
  static PivotTableSummarizeValuesByProduct: string =
    'pivotTableSummarizeValuesByProduct';
  static PivotTableSummarizeValuesMoreOptions: string =
    'pivotTableSummarizeValuesMoreOptions';
  static PivotTableShowValueAs: string = 'pivotTableShowValueAs';
  static PivotTableShowValueAsMoreOptions: string =
    'pivotTableShowValueAsMoreOptions';
  static PivotTableShowValueAsNoCalculation: string =
    'pivotTableShowValueAsNoCalculation';
  static PivotTableShowValueAsPercentOfGrandTotal: string =
    'pivotTableShowValueAsPercentOfGrandTotal';
  static PivotTableShowValueAsPercentOfColumnTotal: string =
    'pivotTableShowValueAsPercentOfColumnTotal';
  static PivotTableShowValueAsPercentOfRowTotal: string =
    'pivotTableShowValueAsPercentOfRowTotal';
  static PivotTableShowValueAsPercentOf: string =
    'pivotTableShowValueAsPercentOf';
  static PivotTableShowValueAsParentRowTotal: string =
    'pivotTableShowValueAsParentRowTotal';
  static PivotTableShowValueAsParentColumnTotal: string =
    'pivotTableShowValueAsParentColumnTotal';
  static PivotTableShowValueAsParentTotal: string =
    'pivotTableShowValueAsParentTotal';
  static PivotTableShowValueAsDifferenceFrom: string =
    'pivotTableShowValueAsDifferenceFrom';
  static PivotTableShowValueAsPercentDifferenceFrom: string =
    'pivotTableShowValueAsPercentDifferenceFrom';
  static PivotTableShowValueAsRunningTotalIn: string =
    'pivotTableShowValueAsRunningTotalIn';
  static PivotTableShowValueAsPercentRunningTotalIn: string =
    'pivotTableShowValueAsPercentRunningTotalIn';
  static PivotTableShowValueAsRankSmallestToLargest: string =
    'pivotTableShowValueAsRankSmallestToLargest';
  static PivotTableShowValueAsRankLargestToSmallest: string =
    'pivotTableShowValueAsRankLargestToSmallest';
  static PivotTableShowValueAsIndex: string = 'pivotTableShowValueAsIndex';
  static PivotTableFilter: string = 'pivotTableFilter';
  static PivotTableClearFilterFrom: string = 'contextMenuClearCommand';
  static PivotTableKeepOnlySelectedItems: string =
    'pivotTableKeepOnlySelectedItems';
  static PivotTableHideSelectedItems: string = 'pivotTableHideSelectedItems';
  static PivotTableTop10: string = 'pivotTableTop10';
  static PivotTableLabelFilters: string = 'createDialogForLabelFilter';
  static PivotTableValueFilters: string = 'createDialogForValueFilter';
  static PivotTableExpandOrCollapse: string = 'pivotExpandOrCollapse';
  static PivotTableExpand: string = 'pivotExpand';
  static PivotTableCollapse: string = 'pivotCollapse';
  static PivotTableExpandEntireField: string = 'pivotExpandEntireField';
  static PivotTableCollapseEntireField: string = 'pivotCollapseEntireField';
  static PivotTableContextMenuGroup: string = 'openPivotGroupDialog';
  static PivotTableShowDetails: string = 'pivotShowDetails';
  static PivotTableValueFieldSetting: string = 'openValueFieldSettingDialogCmd';
  static PivotTableChangeDataSource: string = 'pivotTableChangeDataSource';
  static PivotTableRefreshList: string = 'pivotTableRefreshList';
  static PivotTableClearList: string = 'pivotTableClearList';
  static PivotTableFieldsItemsSets: string = 'pivotTableFieldsItemsSets';
  static PivotTableCalculatedField: string = 'pivotTableCalculatedField';
  static PivotTableCalculatedItem: string = 'PivotTableCalculatedItem';
  static PivotTableSolveOrder: string = 'PivotTableSolveOrder';
  static PivotTableListFormulas: string = 'pivotTableListFormulas';
  static PivotTableMove: string = 'pivotTableMove';
  static PivotTableClearAll: string = 'pivotTableClearAll';
  static PivotTableClearFilters: string = 'pivotTableClearFilters';
  static PivotTableFieldList: string = 'pivotTableFieldList';
  static PivotTableShowHeaders: string = 'pivotTableShowHeaders';
  static PivotTableButtons: string = 'pivotTableButtons';
  static PivotTableSubtotals: string = 'pivotTableSubtotals';
  static PivotTableGrandTotals: string = 'pivotTableGrandTotals';
  static PivotTableReportLayout: string = 'pivotTableReportLayout';
  static PivotTableBlankRows: string = 'pivotTableBlankRows';
  static PivotTableRowHeaders: string = 'pivotTableRowHeaders';
  static PivotTableColumnHeaders: string = 'pivotTableColumnHeaders';
  static PivotTableBandedRows: string = 'pivotTableBandedRows';
  static PivotTableBandedColumns: string = 'pivotTableBandedColumns';
  static PivotTableStyle: string = 'pivotTableStyle';
  static PivotTableStyleListContent: string = 'pivotTableStyleListContent';
  static PivotTableSubtotalsNotShow: string = 'pivotTableSubtotalsNotShow';
  static PivotTableSubtotalsAtBottom: string = 'pivotTableSubtotalsAtBottom';
  static PivotTableSubtotalsAtTop: string = 'pivotTableSubtotalsAtTop';
  static PivotTableSubtotalsIncludeFilters: string =
    'pivotTableSubtotalsIncludeFilters';
  static PivotTableGrandTotalsOffRowColumn: string =
    'pivotTableGrandTotalsOffRowColumn';
  static PivotTableGrandTotalsOnRowColumn: string =
    'pivotTableGrandTotalsOnRowColumn';
  static PivotTableGrandTotalsOnRowOnly: string =
    'pivotTableGrandTotalsOnRowOnly';
  static PivotTableGrandTotalsOnColumnOnly: string =
    'pivotTableGrandTotalsOnColumnOnly';
  static PivotTableReportLayoutShowInCompact: string =
    'pivotTableReportLayoutShowInCompact';
  static PivotTableReportLayoutShowInOutline: string =
    'pivotTableReportLayoutShowInOutline';
  static PivotTableReportLayoutShowInTabular: string =
    'pivotTableReportLayoutShowInTabular';
  static PivotTableReportLayoutRepeatAllItemLabels: string =
    'pivotTableReportLayoutRepeatAllItemLabels';
  static PivotTableReportLayoutNotRepeatAllItemLabels: string =
    'pivotTableReportLayoutNotRepeatAllItemLabels';
  static PivotTableInsertBlankRows: string = 'pivotTableInsertBlankRows';
  static PivotTableRemoveBlankRows: string = 'pivotTableRemoveBlankRows';
  static InsertPivotTable: string = 'insertPivotTable';
  static InsertPivotTableFromDataTable: string =
    'insertPivotTableFromDataTable';
  static InsertPivotTableFromDataSource: string =
    'insertPivotTableFromDataSource';
  static PivotShowSubtotal: string = 'pivotShowSubtotal';
  static InsertTableSheet: string = 'insertTableSheet';
  static InsertGanttSheet: string = 'insertGanttSheet';
  static InsertDataManager: string = 'insertDataManager';
  static SetTableSheetRowHeight: string = 'setTableSheetRowHeight';
  static SetTableSheetHeaderRowHeight: string = 'setTableSheetHeaderRowHeight';
  static SetTableSheetStackRowHeight: string = 'setTableSheetStackRowHeight';
  static ShowRowNumber: string = 'showRowNumber';
  static EnableDefineColumn: string = 'enableDefineColumn';
  static AllowAddNew: string = 'allowAddNew';
  static AlternatingRowStyle: string = 'alternatingRowStyle';
  static AlternatingFillRowStep: string = 'alternatingFillRowStep';
  static AlternatingBlankRowStep: string = 'alternatingBlankRowStep';
  static FormatTableSheet: string = 'formatTableSheet';
  static FormatTableSheetListContent: string = 'formatTableSheetListContent';
  static StateRules: string = 'stateRules';
  static TableSheetMenuItemVisibility: string =
    'setTableSheetMenuItemVisibility';
  static TableSheetDefineColumnModifyColumn: string =
    'gc.spread.contextMenu.modifyColumn';
  static TableSheetDefineColumnRemoveColumn: string =
    'gc.spread.contextMenu.removeColumn';
  static TableSheetDefineColumnSetPrimaryKey: string =
    'gc.spread.contextMenu.setPrimaryKey';
  static TableSheetPromote: string = 'gc.spread.contextMenu.promote';
  static TableSheetDemote: string = 'gc.spread.contextMenu.demote';
  static TableSheetMoveUp: string = 'gc.spread.contextMenu.moveUp';
  static TableSheetMoveDown: string = 'gc.spread.contextMenu.moveDown';
  static TableSheetAddAfter: string = 'gc.spread.contextMenu.addAfter';
  static TableSheetAddBefore: string = 'gc.spread.contextMenu.addBefore';
  static TableSheetAddAbove: string = 'gc.spread.contextMenu.addAbove';
  static TableSheetAddBelow: string = 'gc.spread.contextMenu.addBelow';
  static TableSheetExpandAllLevels: string =
    'gc.spread.contextMenu.expandAllLevels';
  static TableSheetCollapseAllLevels: string =
    'gc.spread.contextMenu.collapseAllLevels';
  static TableSheetExpandLevel1: string = 'gc.spread.contextMenu.expandLevel1';
  static TableSheetExpandLevel2: string = 'gc.spread.contextMenu.expandLevel2';
  static TableSheetExpandLevel3: string = 'gc.spread.contextMenu.expandLevel3';
  static TableSheetExpandLevel4: string = 'gc.spread.contextMenu.expandLevel4';
  static TableSheetExpandLevel5: string = 'gc.spread.contextMenu.expandLevel5';
  static TableSheetExpandLevel6: string = 'gc.spread.contextMenu.expandLevel6';
  static TableSheetExpandLevel7: string = 'gc.spread.contextMenu.expandLevel7';
  static TableSheetExpandLevel8: string = 'gc.spread.contextMenu.expandLevel8';
  static TableSheetExpandLevel9: string = 'gc.spread.contextMenu.expandLevel9';
  static ToggleTableSheetPanel: string = 'toggleTableSheetPanel';
  static ToggleTableSheetDesignMode: string = 'toggleTableSheetDesignMode';
  static ToggleTableSheetRowAction: string = 'toggleTableSheetRowAction';
  static SubmitTableSheetChanges: string = 'submitTableSheetChanges';
  static CancelTableSheetChanges: string = 'cancelTableSheetChanges';
  static SetTableSheetColumnValue: string = 'setTableSheetColumnValue';
  static SetTableSheetColumnWidth: string = 'setTableSheetColumnWidth';
  static SetTableSheetColumnCaption: string = 'setTableSheetColumnCaption';
  static SetTableSheetColumnDefaultValue: string =
    'setTableSheetColumnDefaultValue';
  static SetTableSheetColumnIsPrimaryKey: string =
    'setTableSheetColumnIsPrimaryKey';
  static SetTableSheetColumnRequired: string = 'setTableSheetColumnRequired';
  static SetTableSheetColumnReadonly: string = 'setTableSheetColumnReadonly';
  static SetTableSheetColumnDataType: string = 'setTableSheetColumnDataType';
  static SetTableSheetColumnDataTypeString: string =
    'setTableSheetColumnDataTypeString';
  static SetTableSheetColumnDataTypeNumber: string =
    'setTableSheetColumnDataTypeNumber';
  static SetTableSheetColumnDataTypeBoolean: string =
    'setTableSheetColumnDataTypeBoolean';
  static SetTableSheetColumnDataTypeDate: string =
    'setTableSheetColumnDataTypeDate';
  static SetTableSheetColumnShowNullAs: string =
    'setTableSheetColumnShowNullAs';
  static SetTableSheetColumnShowEmptyAs: string =
    'setTableSheetColumnShowEmptyAs';
  static SetTableSheetColumnStyle: string = 'setTableSheetColumnStyle';
  static SetTableSheetColumnNamedCellTemplate: string =
    'setTableSheetColumnNamedCellTemplate';
  static SetTableSheetColumnNamedCellTemplateListContent: string =
    'setTableSheetColumnNamedCellTemplateListContent';
  static ClearTableSheetColumnConditionalFormat: string =
    'clearTableSheetColumnConditionalFormat';
  static SetTableSheetColumnHeaderStyle: string =
    'setTableSheetColumnHeaderStyle';
  static SetTableSheetColumnHeaderFit: string = 'setTableSheetColumnHeaderFit';
  static SetTableSheetColumnHeaderFitLabel: string =
    'setTableSheetColumnHeaderFitLabel';
  static SetTableSheetColumnDataValidation: string =
    'setTableSheetColumnDataValidation';
  static TableSheetPanel: string = 'tableSheetPanel';
  static TableSheetPinRows: string = 'gc.spread.contextMenu.pinRows';
  static TableSheetPinColumns: string = 'gc.spread.contextMenu.pinColumns';
  static TableSheetPaste: string = 'gc.spread.contextMenu.pasteValues';
  static ShowFieldList: string = 'showFieldList';
  static HideFieldList: string = 'hideFieldList';
  static PivotTablePanel: string = 'pivotTablePanel';
  static NewPivotTableStyle: string = 'newPivotTableStyle';
  static ClearPivotTableStyle: string = 'clearPivotTableStyle';
  static PivotTableContextMenuRefresh: string = 'pivotTableContextMenuRefresh';
  static PivotTableAutoFitColumn: string = 'pivotTableAutoFitColumn';
  static ReportSheetAddRecord: string = 'reportSheetAddRecord';
  static ReportSheetDeleteRecord: string = 'reportSheetDeleteRecord';
  static ReportSheetSubmit: string = 'reportSheetSubmit';
  static ReportSheetResetCellValue: string = 'reportSheetResetCellValue';
  static ReportSheetCollapseAll: string = 'reportSheetCollapseAll';
  static ReportSheetExpandAll: string = 'reportSheetExpandAll';
  static IndicatorPage: string = 'indicatorPage';
  static Margins: string = 'margins';
  static MarginsLastCustom: string = 'marginsLastCustom';
  static MarginsNormal: string = 'marginsNormal';
  static MarginsWide: string = 'marginsWide';
  static MarginsNarrow: string = 'marginsNarrow';
  static MarginSelector: string = 'marginSelector';
  static IndicatorMargins: string = 'indicatorPageMargins';
  static Orientation: string = 'orientation';
  static OrientationPortrait: string = 'orientationPortrait';
  static OrientationLandscape: string = 'orientationLandscape';
  static PaperSize: string = 'paperSize';
  static PaperKindSelector: string = 'paperKindSelector';
  static PaperSizeLetter: string = 'paperSizeLetter';
  static PaperSizeTabloid: string = 'paperSizeTabloid';
  static PaperSizeLegal: string = 'paperSizeLegal';
  static PaperSizeStatement: string = 'paperSizeStatement';
  static PaperSizeExecutive: string = 'paperSizeExecutive';
  static PaperSizeA3: string = 'paperSizeA3';
  static PaperSizeA4: string = 'paperSizeA4';
  static PaperSizeA5: string = 'paperSizeA5';
  static PaperSizeB4: string = 'paperSizeB4';
  static PaperSizeB5: string = 'paperSizeB5';
  static PrintArea: string = 'printArea';
  static SetPrintArea: string = 'setPrintArea';
  static ClearPrintArea: string = 'clearPrintArea';
  static Breaks: string = 'breaks';
  static InsertPageBreak: string = 'insertPageBreak';
  static RemovePageBreak: string = 'removePageBreak';
  static ResetAllPageBreaks: string = 'resetAllPageBreaks';
  static Background: string = 'background';
  static WorksheetBackground: string = 'worksheetBackground';
  static WorksheetBackgroundRepeat: string = 'worksheetBackgroundRepeat';
  static WorksheetBackgroundOverContent: string =
    'worksheetBackgroundOverContent';
  static PrintTitles: string = 'printTitles';
  static FitPageWidth: string = 'fitPageWidth';
  static IndicatorHeaderOrFooter: string = 'indicatorHeaderOrFooter';
  static IndicatorSheet: string = 'indicatorSheet';
  static CustomMargins: string = 'customMargins';
  static MorePaperSizes: string = 'morePaperSizes';
  static ScaleToFitWidthText: string = 'scaleToFitWidthText';
  static ScaleToFitHeightText: string = 'scaleToFitHeightText';
  static FitPageTall: string = 'fitPageTall';
  static ScaleToFitScaleText: string = 'scaleToFitScaleText';
  static ScaleToFitScaleForToolbar: string = 'scaleToFitScaleForToolbar';
  static FitPageScale: string = 'fitPageScale';
  static PageLayoutGridlinesText: string = 'pageLayoutGridlinesText';
  static PageLayoutPrintGridlines: string = 'pageLayoutPrintGridlines';
  static PageLayoutViewGridlines: string = 'pageLayoutViewGridlines';
  static PageLayoutHeadingsText: string = 'pageLayoutHeadingsText';
  static PageLayoutPrintHeadings: string = 'pageLayoutPrintHeadings';
  static PageLayoutViewHeadings: string = 'pageLayoutViewHeadings';
  static DeleteBackground: string = 'deleteBackground';
  static DeleteWorksheetBackground: string = 'deleteWorksheetBackground';
  static SelectionPaneButton: string = 'selectionPaneButton';
  static SelectionPane: string = 'selectionPane';
  static ThreadedCommentPanel: string = 'threadedCommentPanel';
  static ScenarioPanel: string = 'scenarioPanel';
  static ColumnChartPreview: string = 'columnChartPreview';
  static AutoOutline: string = 'autoOutline';
  static ClearOutline: string = 'clearOutline';
  static InnerGroup: string = 'innerGroup';
  static InnerUngroup: string = 'innerUngroup';
  static ColumnOrBarChartPreview: string = 'columnOrBarChartPreview';
  static LineOrAreaChartPreview: string = 'lineOrAreaChartPreview';
  static TreeMapOrSunburstChartPreview: string =
    'treeMapOrSunburstChartPreview';
  static FunnelOrStockChartPreview: string = 'funnelOrStockChartPreview';
  static PieOrDoughnutChartPreview: string = 'pieOrDoughnutChartPreview';
  static ScatterOrBubbleChartPreview: string = 'scatterOrBubbleChartPreview';
  static ComboChartPreview: string = 'comboChartPreview';
  static MoreComboChart: string = 'moreComboChart';
  static MoreColumnChart: string = 'moreColumnChart';
  static MoreStockChart: string = 'moreStockChart';
  static MoreHierarchyChart: string = 'moreHierarchyChart';
  static MorePieChart: string = 'morePieChart';
  static MoreLineChart: string = 'moreLineChart';
  static MoreScatterChart: string = 'moreScatterChart';
  static ComboChartGroup: string = 'comboChartGroup';
  static ComboChartColumnAndLine: string = 'comboChartColumnAndLine';
  static ComboChartColumnAndArea: string = 'comboChartColumnAndArea';
  static ComboChartColumnAndLineAxis: string = 'comboChartColumnAndLineAxis';
  static ColumnChartGroup: string = 'columnChartGroup';
  static ClusteredColumnChart: string = 'clusteredColumnChart';
  static StackedColumnChart: string = 'stackedColumnChart';
  static StackedColumn100Chart: string = 'stackedColumn100Chart';
  static BarChartGroup: string = 'barChartGroup';
  static StackedBarChart: string = 'stackedBarChart';
  static StackedBar100Chart: string = 'stackedBar100Chart';
  static ClusteredBarChart: string = 'clusteredBarChart';
  static FunnelChartGroup: string = 'funnelChartGroup';
  static FunnelChart: string = 'funnelChart';
  static WaterfallChartGroup: string = 'waterfallChartGroup';
  static WaterfallChart: string = 'waterfallChart';
  static StockChartGroup: string = 'stockChartGroup';
  static StockHLCChart: string = 'stockHLCChart';
  static StockOHLCChart: string = 'stockOHLCChart';
  static StockVHLCChart: string = 'stockVHLCChart';
  static StockVOHLCChart: string = 'stockVOHLCChart';
  static RadarChartGroup: string = 'radarChartGroup';
  static RadarChart: string = 'radarChart';
  static RadarWithMarkersChart: string = 'radarWithMarkersChart';
  static FilledRadarChart: string = 'filledRadarChart';
  static LineChartGroup: string = 'lineChartGroup';
  static LineChart: string = 'lineChart';
  static LineStackedChart: string = 'lineStackedChart';
  static LineStacked100Chart: string = 'lineStacked100Chart';
  static LineMarkersChart: string = 'lineMarkersChart';
  static LineMarkersStackedChart: string = 'lineMarkersStackedChart';
  static LineMarkersStacked100Chart: string = 'lineMarkersStacked100Chart';
  static AreaChartGroup: string = 'areaChartGroup';
  static AreaChart: string = 'areaChart';
  static AreaStackedChart: string = 'areaStackedChart';
  static AreaStacked100Chart: string = 'areaStacked100Chart';
  static PieChartGroup: string = 'pieChartGroup';
  static PieChart: string = 'pieChart';
  static DoughnutChartGroup: string = 'doughnutChartGroup';
  static DoughnutChart: string = 'doughnutChart';
  static ScatterChartGroup: string = 'scatterChartGroup';
  static ScatterChart: string = 'scatterChart';
  static ScatterSmoothChart: string = 'scatterSmoothChart';
  static ScatterSmoothMarkersChart: string = 'scatterSmoothMarkersChart';
  static ScatterStraightMarkersChart: string = 'scatterStraightMarkersChart';
  static ScatterStraightChart: string = 'scatterStraightChart';
  static BubbleChartGroup: string = 'bubbleChartGroup';
  static BubbleChart: string = 'bubbleChart';
  static TreemapChartGroup: string = 'treemapChartGroup';
  static TreemapChart: string = 'treemapChart';
  static SunburstChartGroup: string = 'sunburstChartGroup';
  static SunburstChart: string = 'sunburstChart';
  static SparklineGallery: string = 'sparklineGallery';
  static LineSparklineGroup: string = 'lineSparklineGroup';
  static BarSparklineGroup: string = 'barSparklineGroup';
  static PieSparklineGroup: string = 'pieSparklineGroup';
  static ScatterSparklineGroup: string = 'scatterSparklineGroup';
  static OtherSparklineGroup: string = 'otherSparklineGroup';
  static CalendarSparklineGroup: string = 'calendarSparklineGroup';
  static SheetTabMoveOrCopy: string = 'sheetTabMoveOrCopy';
  static InsertPivotSlicer: string = 'insertPivotSlicer';
  static InsertPivotTimeline: string = 'insertPivotTimeline';
  static SlicerReportConnections: string = 'slicerReportConnections';
  static PivotFilterConnections: string = 'pivotFilterConnections';
  static ChangeSheetTabPosition: string =
    'gc.spread.contextMenu.changeSheetTabPosition';
  static SheetTabLeft: string = 'sheetTabLeft';
  static SheetTabRight: string = 'sheetTabRight';
  static SheetTabBottom: string = 'sheetTabBottom';
  static SheetTabTop: string = 'sheetTabTop';
  static PrintLineVisible: string = 'printLineVisible';
  static TimelineShowHeader: string = 'timelineShowHeader';
  static TimelineShowScrollbar: string = 'timelineShowScrollbar';
  static TimelineShowSelectionLabel: string = 'timelineShowSelectionLabel';
  static TimelineShowTimeLevel: string = 'timelineShowTimeLevel';
  static TimelineStyleListContent: string = 'timelineStyleListContent';
  static NewTimelineStyle: string = 'newTimelineStyle';
  static GanttSheetTextStyle: string = 'GanttSheetTextStyle';
  static GanttSheetGridlines: string = 'GanttSheetGridlines';
  static GanttSheetProgressLine: string = 'GanttSheetProgressLine';
  static GanttSheetLayout: string = 'GanttSheetLayout';
  static GanttSheetFormat: string = 'GanttSheetFormat';
  static GanttSheetFormatBar: string = 'GanttSheetFormatBar';
  static GanttSheetFormatBarStyles: string = 'GanttSheetFormatBarStyles';
  static GanttSheetProjectInformation: string = 'GanttSheetProjectInformation';
  static GanttSheetTimescaleDropdown: string = 'GanttSheetTimescaleDropdown';
  static GanttSheetTimescaleLabel: string = 'GanttSheetTimescaleLabel';
  static GanttSheetInsertTask: string = 'GanttSheetInsertTask';
  static GanttSheetInsertSummary: string = 'GanttSheetInsertSummary';
  static GanttSheetInsertMilestone: string = 'GanttSheetInsertMilestone';
  static GanttSheetTaskInformation: string = 'GanttSheetTaskInformation';
  static GanttSheetProjectSummaryVisible: string =
    'GanttSheetProjectSummaryVisible';
  static GanttSheetSummaryVisible: string = 'GanttSheetSummaryVisible';
  static GanttSheetZoomDropdown: string = 'GanttSheetZoomDropdown';
  static GanttSheetZoomIn: string = 'GanttSheetZoomIn';
  static GanttSheetZoomOut: string = 'GanttSheetZoomOut';
  static GanttSheetZoomToProject: string = 'GanttSheetZoomToProject';
  static GanttSheetZoomToSelectedTask: string = 'GanttSheetZoomToSelectedTask';
  static GanttSheetZoomCustom: string = 'GanttSheetZoomCustom';
  static GanttSheetManuallySchedule: string = 'GanttSheetManuallySchedule';
  static GanttSheetAutoSchedule: string = 'GanttSheetAutoSchedule';
  static GanttSheetNewTaskMode: string = 'GanttSheetNewTaskMode';
  static GanttSheetScrollToTask: string = 'GanttSheetScrollToTask';
  static GanttSheetPaste: string = 'gc.spread.contextMenu.pasteGanttValues';
  static GanttSheetContextMenuScrollToTask: string =
    'GanttSheetContextMenuScrollToTask';
  static GanttSheetContextMenuInsertTask: string =
    'GanttSheetContextMenuInsertTask';
  static GanttSheetContextMenuDeleteTask: string =
    'GanttSheetContextMenuDeleteTask';
  static GanttSheetContextMenuAutoSchedule: string =
    'GanttSheetContextMenuAutoSchedule';
  static GanttSheetContextMenuManuallySchedule: string =
    'GanttSheetContextMenuManuallySchedule';
  static GanttSheetContextMenuClearContents: string =
    'GanttSheetContextMenuClearContents';
  static GanttSheetContextMenuTextStyles: string =
    'GanttSheetContextMenuTextStyles';
  static GanttSheetContextMenuTaskInformation: string =
    'GanttSheetContextMenuTaskInformation';
  static GanttSheetContextMenuTimescale: string =
    'GanttSheetContextMenuTimescale';
  static GanttSheetContextMenuZoom: string = 'GanttSheetContextMenuZoom';
  static GanttSheetContextMenuGridlines: string =
    'GanttSheetContextMenuGridlines';
  static GanttSheetContextMenuBarStyles: string =
    'GanttSheetContextMenuBarStyles';
  static GanttSheetContextMenuLayout: string = 'GanttSheetContextMenuLayout';
  static GanttSheetContextMenuNonWorkingTime: string =
    'GanttSheetContextMenuNonWorkingTime';
  static GanttSheetContextMenuFormatBar: string =
    'GanttSheetContextMenuFormatBar';
  static GanttSheetFindDropdown: string = 'GanttSheetFindDropdown';
  static GanttSheetCompleteTask0: string = 'GanttSheetCompleteTask0';
  static GanttSheetCompleteTask25: string = 'GanttSheetCompleteTask25';
  static GanttSheetCompleteTask50: string = 'GanttSheetCompleteTask50';
  static GanttSheetCompleteTask75: string = 'GanttSheetCompleteTask75';
  static GanttSheetCompleteTask100: string = 'GanttSheetCompleteTask100';
  static GanttSheetIndentTask: string = 'GanttSheetIndentTask';
  static GanttSheetOutdentTask: string = 'GanttSheetOutdentTask';
  static GanttSheetLinkTasks: string = 'GanttSheetLinkTasks';
  static GanttSheetUnlinkTasks: string = 'GanttSheetUnLinkTasks';
  static GanttSheetTaskMove: string = 'GanttSheetTaskMove';
  static GanttSheetSortDropdown: string = 'GanttSheetSortDropdown';
  static GanttSheetSortByStart: string = 'GanttSheetSortByStart';
  static GanttSheetSortByFinish: string = 'GanttSheetSortByFinish';
  static GanttSheetSortByTaskNumber: string = 'GanttSheetSortByTaskNumber';
  static GanttSheetCustomSort: string = 'GanttSheetCustomSort';
  static GanttSheetChangeWorkingTime: string = 'GanttSheetChangeWorkingTime';
  static FormatPane: string = 'FormatPane';
  static PivotSortMoreOptions: string = 'pivotSortMoreOptions';
  static InsertReportSheet: string = 'insertReportSheet';
  static ReportSheetWizard: string = 'reportSheetWizard';
  static ReportSheetImportTemplate: string = 'reportSheetImportTemplate';
  static ReportSheetDirtyDataStyle: string = 'reportSheetDirtyDataStyle';
  static ReportSheetHiddenRowColStyle: string = 'reportSheetHiddenRowColStyle';
  static ReportSheetShowHiddenRowCol: string = 'reportSheetShowHiddenRowCol';
  static ReportSheetDataEntrySetting: string = 'reportSheetDataEntrySetting';
  static ReportSheetPaginationSetting: string = 'reportSheetPaginationSetting';
  static ReportSheetDataEntryPreview: string = 'reportSheetDataEntryPreview';
  static ReportSheetPaginatedPreview: string = 'reportSheetPaginatedPreview';
  static ReportCellPanel: string = 'reportCellPanel';
  static TableListPanel: string = 'tableListPanel';
  static TemplateSetProperties: string = 'templateSetProperties';
  static ReportSheetDesignMode: string = 'reportSheetDesignMode';
  static ReportSheetSetDirtyStyle: string = 'reportSheetSetDirtyStyle';
  static TemplateSheetSetTitleRows: string = 'templateSheetSetTitleRows';
  static TemplateSheetSetEndRows: string = 'templateSheetSetEndRows';
  static TemplateSheetSetTitleCols: string = 'templateSheetSetTitleCols';
  static TemplateSheetSetEndCols: string = 'templateSheetSetEndCols';
  static TemplateSheetCancelRowAndCol: string = 'templateSheetCancelRowAndCol';
  static TemplateSetPaginationInfo: string = 'templateSetPaginationInfo';
  static ReportSheetPrintAllPagesSetting: string =
    'reportSheetPrintAllPagesSetting';
  static PageLayoutGridLineSeparator: string = 'pageLayoutGridLineSeparator';
  static ToggleDesignParameterUI: string = 'toggleDesignParameterUI';
  static AddParameterValue: string = 'addParameterValue';
  static ParameterPanel: string = 'parameterPanel';
  static DesignSpread: string = 'designSpread';
  static SubmitOnChange: string = 'submitOnChange';
  static ParameterPanelBindingPathText: string =
    'parameterPanelBindingPathText';
  static ParameterPanelBindingPathList: string =
    'parameterPanelBindingPathList';
  static ParameterUISmartTag: string = 'parameterUISmartTag';
  static ReportSheetCellBinding: string = 'reportSheetCellBinding';
  static PaginationBarNextPage: string = 'paginationBarNextPage';
  static PaginationBarPreviousPage: string = 'paginationBarPreviousPage';
  static PaginationBarFirstPage: string = 'paginationBarFirstPage';
  static PaginationBarLastPage: string = 'paginationBarLastPage';
  static SetPaginationBarPageNumber: string = 'setPaginationBarPageNumber';
  static PaginationAllPagesNumber: string = 'paginationAllPagesNumber';
  static GeneratePages: string = 'generatePages';
  static ReportLayoutSetting: string = 'reportLayoutSetting';
  static ThemeSetting: string = 'ThemeSetting';
  static ThemeColors: string = 'ThemeColors';
  static ThemeFonts: string = 'ThemeFonts';
  static ToggleReportSheetPanel: string = 'toggleReportSheetPanel';
  static DataValidationInReportSheet: string = 'dataValidationInReportSheet';
  static ReportSheetCircleInvalidData: string = 'reportSheetCircleInvalidData';
  static PasteFormulaAndNumberFormat: string = 'pasteFormulaAndNumberFormat';
  static PasteKeepSourceFormatting: string = 'pasteKeepSourceFormatting';
  static PasteNoBorders: string = 'pasteNoBorders';
  static PasteColumnWidth: string = 'pasteColumnWidth';
  static PasteTranspose: string = 'pasteTranspose';
  static PasteValueAndNumberFormat: string = 'pasteValueAndNumberFormat';
  static PasteValueAndSourceFormat: string = 'pasteValueAndSourceFormat';
  static PasteLink: string = 'pasteLink';
  static PasteLinkedPicture: string = 'pasteLinkedPicture';
  static OpenPasteSpecialDialog: string = 'openPasteSpecialDialog';
  static FormulaReport: string = 'formulaReport';
  static TableSheetGroupLayoutSetting: string = 'tableSheetGroupLayoutSetting';
  static TableSheetGroupLayoutPosition: string =
    'tableSheetGroupLayoutPosition';
  static TableSheetGroupLayoutText: string = 'tableSheetGroupLayoutText';
  static TableSheetGroupPositionText: string = 'TableSheetGroupPositionText';
  static ReportSheetInsertContainer: string = 'reportSheetInsertContainer';
  static ReportSheetDeleteContainer: string = 'reportSheetDeleteContainer';
  static CommandPalettePanel: string = 'commandPalettePanel';
  static CommandPaletteButton: string = 'commandPaletteButton';
  static TransformCells: string = 'transformCells';
  static ReportSheetTemplateRangeHeader: string =
    'reportSheetTemplateRangeHeader';
  static ReportSheetTemplateRangeFooter: string =
    'reportSheetTemplateRangeFooter';
  static ReportSheetTemplateRangeDetail: string =
    'reportSheetTemplateRangeDetail';
  static ReportSheetTemplateRangeReset: string =
    'reportSheetTemplateRangeReset';
  static ReportSheetTemplateRangeGroup: string =
    'reportSheetTemplateRangeGroup';
  static ReportSheetTemplateRangeGroupHeader: string =
    'reportSheetTemplateRangeGroupHeader';
  static ReportSheetTemplateRangeGroupFooter: string =
    'reportSheetTemplateRangeGroupFooter';
  static ReportSheetTemplateRangePanel: string =
    'reportSheetTemplateRangePanel';
  static ContextMenuDeleteThreadedComment: string =
    'gc.spread.contextMenu.deleteThreadedComment';
  static ContextMenuEditThreadedComment: string =
    'gc.spread.contextMenu.replyToThreadedComment';
  static ContextMenuNewThreadedComment: string =
    'gc.spread.contextMenu.insertThreadedComment';
  static NewThreadedComment: string = 'NewThreadedComment';
  static DeleteThreadedComment: string = 'DeleteThreadedComment';
  static ShowThreadedComments: string = 'ShowThreadedComments';
  static NextThreadedComment: string = 'NextThreadedComment';
  static PreviousThreadedComment: string = 'PreviousThreadedComment';
  static WhatIfAnalysis: string = 'whatIfAnalysis';
  static GoalSeek: string = 'goalSeek';
  static DataTable: string = 'dataTable';
  static ShowScenarioPanel: string = 'showScenarioPanel';
}

/**
 * Identificativi stabili per cercare i template; la presenza di un nome non garantisce che il template sia implementato.
 * @example
 * const template = getTemplate(TemplateNames.FormatDialogTemplate);
 */
export class TemplateNames {
  static BarcodeDialogTemplate: string = 'barcodeDialogTemplate';
  static MoveChartDialogTemplate: string = 'moveChartDialogTemplate';
  static InsertDataChartDialogTemplate: string =
    'insertDataChartDialogTemplate';
  static ColumnWidthDialogTemplate: string = 'columnWidthDialogTemplate';
  static HeaderCellDialogTemplate: string = 'headerCellDialogTemplate';
  static OutlineColumnDialogTemplate: string = 'outlineColumnDialogTemplate';
  static RowHeightDialogTemplate: string = 'rowHeightDialogTemplate';
  static DefaultRowHeightDialogTemplate: string =
    'defaultRowHeightDialogTemplate';
  static DefaultColumnWidthDialogTemplate: string =
    'defaultColumnWidthDialogTemplate';
  static FormatSlicerDialogTemplate: string = 'formatSlicerDialogTemplate';
  static StatusBarPanelTemplate: string = 'statusBarPanelTemplate';
  static AltTextTemplate: string = 'altTextTemplate';
  static TableSheetPanelTemplate: string = 'tableSheetPanelTemplate';
  static StateManagerTemplate: string = 'stateManagerTemplate';
  static TableSheetMenuItemVisibilityTemplate: string =
    'tableSheetMenuItemVisibilityTemplate';
  static NewStateTemplate: string = 'newStateTemplate';
  static ShapeTemplate: string = 'shapeTemplate';
  static FormulaBarTemplate: string = 'formulaBarTemplate';
  static FiledListTemplate: string = 'filedListTemplate';
  static BindDataManagerDialogTemplate: string =
    'bindDataManagerDialogTemplate';
  static TreeMapChartPanelTemplate: string = 'treeMapChartPanelTemplate';
  static FunnelChartPanelTemplate: string = 'funnelChartPanelTemplate';
  static WaterfallChartPanelTemplate: string = 'waterfallChartPanelTemplate';
  static SunburstChartTemplate: string = 'sunburstChartTemplate';
  static StockChartTemplate: string = 'stockChartTemplate';
  static ScatterChartTemplate: string = 'scatterChartTemplate';
  static RadarChartTemplate: string = 'radarChartTemplate';
  static PieChartTemplate: string = 'pieChartTemplate';
  static LineChartTemplate: string = 'lineChartTemplate';
  static ComboChartTemplate: string = 'comboChartTemplate';
  static ColumnChartTemplate: string = 'columnChartTemplate';
  static BarChartTemplate: string = 'barChartTemplate';
  static AreaChartTemplate: string = 'areaChartTemplate';
  static FileMenuPanelTemplate: string = 'fileMenuPanelTemplate';
  static FormulaEditorPanelTemplate: string = 'formulaEditorPanelTemplate';
  static DataChartPanelTemplate: string = 'dataChartPanelTemplate';
  static ZoomDialogTemplate: string = 'zoomDialogTemplate';
  static SlicerSettingTemplate: string = 'slicerSettingTemplate';
  static FormatDialogTemplate: string = 'formatDialogTemplate';
  static ConditionalFormatDialogTemplate: string =
    'conditionalFormatDialogTemplate';
  static NewCellStyleDialogTemplate: string = 'newCellStyleDialogTemplate';
  static RangeSelectDialogTemplate: string = 'rangeSelectDialogTemplate';
  static MoreColorTemplate: string = 'moreColorTemplate';
  static MessageBoxTemplate: string = 'messageBoxTemplate';
  static CustomErrorBarDialogTemplate: string = 'customErrorBarDialogTemplate';
  static InsertSlicerDialogTemplate: string = 'insertSlicerDialogTemplate';
  static TableStyleDialogTemplate: string = 'tableStyleDialogTemplate';
  static PivotTableStyleDialogTemplate: string =
    'pivoTtableStyleDialogTemplate';
  static FormatCommentDialogTemplate: string = 'formatCommentDialogTemplate';
  static TimePickerOptionDialogTemplate: string =
    'timePickerOptionDialogTemplate';
  static RichTextDialogTemplate: string = 'richTextDialogTemplate';
  static MonthPickerOptionDialogTemplate: string =
    'monthPickerOptionDialogTemplate';
  static VBarSparklineDialogTemplate: string = 'vBarSparklineDialogTemplate';
  static CellTagTemplate: string = 'cellTagTemplate';
  static CellAltTextTemplate: string = 'cellAltTextTemplate';
  static VariSparklineDialogTemplate: string = 'variSparklineDialogTemplate';
  static LollipopVariSparklineDialogTemplate: string =
    'lollipopVariSparklineDialogTemplate';
  static ResizeTableDialogTemplate: string = 'resizeTableDialogTemplate';
  static AreaSparklineDialogTemplate: string = 'areaSparklineDialogTemplate';
  static HBarSparklineDialogTemplate: string = 'hBarSparklineDialogTemplate';
  static SheetSettingDialogTemplate: string = 'sheetSettingDialogTemplate';
  static InsertTableDialogTemplate: string = 'insertTableDialogTemplate';
  static InsertCameraShapeDialogTemplate: string =
    'insertCameraShapeDialogTemplate';
  static FillSeriesDialogTemplate: string = 'fillSeriesDialogTemplate';
  static CheckboxCellTypeDialogTemplate: string =
    'checkboxCellTypeDialogTemplate';
  static ButtonListCellTypeDialogTemplate: string =
    'buttonListCellTypeDialogTemplate';
  static InsertChartDlgTemplate: string = 'insertChartDlgTemplate';
  static ChangeChartDlgTemplate: string = 'changeChartDlgTemplate';
  static DateOccurringRuleDialogTemplate: string =
    'dateOccurringRuleDialogTemplate';
  static InsertSparkLineDialogTemplate: string =
    'insertSparkLineDialogTemplate';
  static StyleSettingTemplate: string = 'styleSettingTemplate';
  static FindDialogTemplate: string = 'findDialogTemplate';
  static InsertFunctionDialogTemplate: string = 'insertFunctionDialogTemplate';
  static CellsDeleteDialogTemplate: string = 'cellsDeleteDialogTemplate';
  static BindingIndicator: string = 'bindingIndicator';
  static SaveFileDialogTemplate: string = 'saveFileDialogTemplate';
  static SelectedDataSourceTemplate: string = 'selectedDataSourceTemplate';
  static BindDataSourceTemplate: string = 'bindDataSourceTemplate';
  static ColumnTagTemplate: string = 'columnTagTemplate';
  static ColorComboEditorOptionDialogTemplate: string =
    'colorComboEditorOptionDialogTemplate';
  static NewNameTemplate: string = 'newNameTemplate';
  static EditNameTemplate: string = 'editNameTemplate';
  static DefaultValueTemplate: string = 'defaultValueTemplate';
  static SlicerStyleDialogTemplate: string = 'slicerStyleDialogTemplate';
  static TimelineStyleDialogTemplate: string = 'timelineStyleDialogTemplate';
  static YearCalendarSparklineDialogTemplate: string =
    'yearCalendarSparklineDialogTemplate';
  static SpreadSettingDialogTemplate: string = 'spreadSettingDialogTemplate';
  static RowHeightDialogTemplate2: string = 'rowHeightDialogTemplate2';
  static StackedSparklineDialogTemplate: string =
    'stackedSparklineDialogTemplate';
  static SparklineWeightDialogTemplate: string =
    'sparklineWeightDialogTemplate';
  static SpreadSparklineDialogTemplate: string =
    'spreadSparklineDialogTemplate';
  static ParetoSparklineDialogTemplate: string =
    'paretoSparklineDialogTemplate';
  static MarkerColorDialogTemplate: string = 'markerColorDialogTemplate';
  static ButtonCellTypeDialogTemplate: string = 'buttonCellTypeDialogTemplate';
  static ScatterSparklineDialogTemplate: string =
    'scatterSparklineDialogTemplate';
  static BoxPlotSparklineDialogTemplate: string =
    'boxPlotSparklineDialogTemplate';
  static ChartTrendlineDialogTemplate: string = 'chartTrendlineDialogTemplate';
  static UnGroupTemplate: string = 'unGroupTemplate';
  static BulletSparklineDialogTemplate: string =
    'bulletSparklineDialogTemplate';
  static Bottom10RuleDialogTemplate: string = 'bottom10RuleDialogTemplate';
  static Bottom10PercentRuleDialogTemplate: string =
    'bottom10PercentRuleDialogTemplate';
  static NewFormattingRuleDialogTemplate: string =
    'newFormattingRuleDialogTemplate';
  static EditFormattingRuleDialogTemplate: string =
    'editFormattingRuleDialogTemplate';
  static GreaterThanRuleDialogTemplate: string =
    'greaterThanRuleDialogTemplate';
  static BelowAverageRuleDialogTemplate: string =
    'belowAverageRuleDialogTemplate';
  static GroupDirectionTemplate: string = 'groupDirectionTemplate';
  static SeriesAddDialogTemplate: string = 'seriesAddDialogTemplate';
  static FontDialogTemplate: string = 'fontDialogTemplate';
  static RowTagTemplate: string = 'rowTagTemplate';
  static RuleManagerDialogTemplate: string = 'ruleManagerDialogTemplate';
  static TableSheetRuleManagerDialogTemplate: string =
    'tableSheetRuleManagerDialogTemplate';
  static TextContainRuleDialogTemplate: string =
    'textContainRuleDialogTemplate';
  static HyperlinkDialogTemplate: string = 'hyperlinkDialogTemplate';
  static SheetTagTemplate: string = 'sheetTagTemplate';
  static PasswordDialog: string = 'passwordDialog';
  static DateTimePickerOptionDialogTemplate: string =
    'dateTimePickerOptionDialogTemplate';
  static ListOptionDialogTemplate: string = 'listOptionDialogTemplate';
  static SliderOptionDialogTemplate: string = 'sliderOptionDialogTemplate';
  static WorkflowListOptionDialogTemplate: string =
    'workflowListOptionDialogTemplate';
  static MultiColumnPickerOptionDialogTemplate: string =
    'multiColumnPickerOptionDialogTemplate';
  static ActiveDialogTemplate: string = 'activeDialogTemplate';
  static ChartErrorBarDialogTemplate: string = 'chartErrorBarDialogTemplate';
  static HideAndEmptyCellSettingDialogTemplate: string =
    'hideAndEmptyCellSettingDialogTemplate';
  static SeriesEditDialogTemplate: string = 'seriesEditDialogTemplate';
  static TextToColumnDialogWizardStep1Template: string =
    'textToColumnDialogWizardStep1Template';
  static TextToColumnDialogWizardStep2DelimitedTemplate: string =
    'textToColumnDialogWizardStep2DelimitedTemplate';
  static TextToColumnDialogWizardStep2FixedWidthTemplate: string =
    'textToColumnDialogWizardStep2FixedWidthTemplate';
  static TextToColumnDialogAdvancedDialogTemplate: string =
    'textToColumnDialogAdvancedDialogTemplate';
  static TextToColumnDialogWizardStep3Template: string =
    'textToColumnDialogWizardStep3Template';
  static RemoveDuplicatesTemplate: string = 'removeDuplicatesTemplate';
  static RemoveDuplicatesWarning: string = 'removeDuplicatesWarning';
  static DataValidationDialogTemplate: string = 'dataValidationDialogTemplate';
  static SortOptionDialogTemplate: string = 'sortOptionDialogTemplate';
  static MoreFunctionDialogTemplate: string = 'moreFunctionDialogTemplate';
  static PieSparklineDialogTemplate: string = 'pieSparklineDialogTemplate';
  static DataLabelSelectRangeDialogTemplate: string =
    'dataLabelSelectRangeDialogTemplate';
  static NameManagerDialogTemplate: string = 'nameManagerDialogTemplate';
  static EditLinksDialogTemplate: string = 'editLinksDialogTemplate';
  static ColumnWidthDialogTemplate2: string = 'columnWidthDialogTemplate2';
  static ProtectSheetDialogTemplate: string = 'protectSheetDialogTemplate';
  static UnprotectSheetDialogTemplate: string = 'unprotectSheetDialogTemplate';
  static ConfirmPasswordDialogTemplate: string =
    'confirmPasswordDialogTemplate';
  static GroupTemplate: string = 'groupTemplate';
  static SubTotalDialogTemplate: string = 'subTotalDialogTemplate';
  static CustomSortDialogTemplate: string = 'customSortDialogTemplate';
  static CellsInsertDialogTemplate: string = 'cellsInsertDialogTemplate';
  static CheckListCellTypeDialogTemplate: string =
    'checkListCellTypeDialogTemplate';
  static ComboBoxCellTypeTemplate: string = 'comboBoxCellTypeTemplate';
  static DiagonalCellTypeTemplate: string = 'diagonalCellTypeTemplate';
  static HyperLinkCellTypeDialogTemplate: string =
    'hyperLinkCellTypeDialogTemplate';
  static RadioListCellTypeDialogTemplate: string =
    'radioListCellTypeDialogTemplate';
  static GotoDialogTemplate: string = 'gotoDialogTemplate';
  static GotoSpecialDialogTemplate: string = 'gotoSpecialDialogTemplate';
  static CellStateManagerTemplate: string = 'cellStateManagerTemplate';
  static NewCellStateTemplate: string = 'newCellStateTemplate';
  static AboveAverageRuleDialogTemplate: string =
    'aboveAverageRuleDialogTemplate';
  static BetweenRuleDialogTemplate: string = 'betweenRuleDialogTemplate';
  static NegativeDataDialogTemplate: string = 'negativeDataDialogTemplate';
  static DuplicateValueRuleDialogTemplate: string =
    'duplicateValueRuleDialogTemplate';
  static EqualToRuleDialogTemplate: string = 'equalToRuleDialogTemplate';
  static LessThanRuleDialogTemplate: string = 'lessThanRuleDialogTemplate';
  static Top10RuleDialogTemplate: string = 'top10RuleDialogTemplate';
  static Top10PercentRuleDialogTemplate: string =
    'top10PercentRuleDialogTemplate';
  static HyperLinkTemplate: string = 'hyperLinkTemplate';
  static CascadeSparklineDialogTemplate: string =
    'cascadeSparklineDialogTemplate';
  static CompatibleSparklineDialogTemplate: string =
    'compatibleSparklineDialogTemplate';
  static MonthCalendarSparklineDialogTemplate: string =
    'monthCalendarSparklineDialogTemplate';
  static RangeBlockSparklineDialogTemplate: string =
    'rangeBlockSparklineDialogTemplate';
  static GaugeKPISparklineDialogTemplate: string =
    'gaugeKPISparklineDialogTemplate';
  static GaugeKPILabelOptionDialog: string = 'gaugeKPILabelOptionDialog';
  static GaugeKPIStyleSettingDialog: string = 'gaugeKPIStyleSettingDialog';
  static FillEffectDialogTemplate: string = 'fillEffectDialogTemplate';
  static RangeTemplateDialogTemplate: string = 'rangeTemplateDialogTemplate';
  static FunctionLetDialogTemplate: string = 'functionLetDialogTemplate';
  static FunctionLambdaDialogTemplate: string = 'functionLambdaDialogTemplate';
  static HistogramSparklineDialogTemplate: string =
    'histogramSparklineTemplate';
  static ProgressSparklineDialogTemplate: string =
    'progressSparklineDialogTemplate';
  static ImageSparklineDialogTemplate: string = 'imageSparklineDialogTemplate';
  static PivotTableFieldSettingWithShowValueAsDialogTemplate: string =
    'pivotTableFieldSettingWithShowValueAsDialogTemplate';
  static PivotTableFieldSettingWithFiltersDialogTemplate: string =
    'pivotTableFieldSettingWithFiltersDialogTemplate';
  static PivotTableFieldSettibfFormatDialogTemplate: string =
    'pivotTableFieldSettibfFormatDialogTemplate';
  static PivotTableOptionsDialogTemplate: string =
    'pivotTableOptionsDialogTemplate';
  static CalculatedFieldsDialogTemplate: string =
    'calculatedFieldsDialogTemplate';
  static CalculatedItemsDialogTemplate: string =
    'calculatedItemsDialogTemplate';
  static CalculatedItemSolveOrderDialogTemplate: string =
    'calculatedItemSolveOrderDialogTemplate';
  static PivotShowReportFilterDialogTemplate: string =
    'pivotShowReportFilterDialogTemplate';
  static InsertPivotTableDialogTemplate: string =
    'insertPivotTableDialogTemplate';
  static InsertPivotTableFromDataSourceDialogTemplate: string =
    'insertPivotTableFromDataSourceDialogTemplate';
  static PivotTablePanelTemplate: string = 'pivotTablePanelTemplate';
  static MovePivotTableDialogTemplate: string = 'movePivotTableDialogTemplate';
  static PivotTableExpandFieldTemplate: string =
    'pivotTableExpandFieldTemplate';
  static GroupPivotTableTemplate: string = 'groupPivotTableTemplate';
  static GroupDatePivotTableTemplate: string = 'groupDatePivotTableTemplate';
  static SelectionPane: string = 'selectionPane';
  static ThreadedCommentPanel: string = 'threadedCommentPanel';
  static ScenarioPanel: string = 'scenarioPanel';
  static UnhideSheetTemplate: string = 'unhideSheetTemplate';
  static PageSetupDialogTemplate: string = 'pageSetupDialogTemplate';
  static MoveOrCopyTemplate: string = 'moveOrCopyTemplate';
  static ReportConnectionsDialogTemplate: string =
    'reportConnectionsDialogTemplate';
  static FilterConnectionsDialogTemplate: string =
    'filterConnectionsDialogTemplate';
  static TableSheetDataSourceTemplate: string = 'tableSheetDataSourceTemplate';
  static TableSheetDataSourceReadDataTemplate: string =
    'tableSheetDataSourceReadDataTemplate';
  static ReportWizardDialog: string = 'reportWizardDialog';
  static ReportDataEntrySettingDialog: string = 'reportDataEntrySettingDialog';
  static ReportPaginationSettingDialog: string =
    'reportPaginationSettingDialog';
  static WriteBackRuleFieldValueEditor: string =
    'writeBackRuleFieldValueEditor';
  static ReportCellPanelTemplate: string = 'reportCellPanelTemplate';
  static TableListPanelTemplate: string = 'tableListPanelTemplate';
  static ReportImportTemplateTemplate: string = 'reportImportTemplateTemplate';
  static ReportTemplateCellSortTemplate: string =
    'reportTemplateCellSortTemplate';
  static ReportCellFilterTemplate: string = 'reportCellFilterTemplate';
  static ReportCellAdvancedGroupTemplate: string =
    'reportCellAdvancedGroupTemplate';
  static ParameterPanelTemplate: string = 'parameterPanelTemplate';
  static DesignSpreadTemplate: string = 'designSpreadTemplate';
  static AddParameterValueTemplate: string = 'addParameterValueTemplate';
  static ParameterUISmartTagTemplate: string = 'parameterUISmartTagTemplate';
  static ImageRichDataSmartTagTemplate: string =
    'imageRichDataSmartTagTemplate';
  static ImageRichDataPreviewPanelTemplate: string =
    'imageRichDataPreviewPanelTemplate';
  static PictureShapeSmartTagTemplate: string = 'pictureShapeSmartTagTemplate';
  static ReportSheetCellBindingTemplate: string =
    'reportSheetCellBindingTemplate';
  static GanttSheetTextStyleDialogTemplate: string =
    'GanttSheetTextStyleDialogTemplate';
  static GanttSheetLayoutDialogTemplate: string =
    'GanttSheetLayoutDialogTemplate';
  static GanttSheetProgressLineDialogTemplate: string =
    'GanttSheetProgressLineDialogTemplate';
  static GanttSheetBarStylesDialogTemplate: string =
    'GanttSheetBarStylesDialogTemplate';
  static GanttSheetBarStyleRulesDialogTemplate: string =
    'GanttSheetBarStyleRulesDialogTemplate';
  static GanttSheetProjectInformationDialogTemplate: string =
    'GanttSheetProjectInformationDialogTemplate';
  static GanttSheetTimescaleDialogTemplate: string =
    'GanttSheetTimescaleDialogTemplate';
  static GanttSheetTaskInformationDialogTemplate: string =
    'GanttSheetTaskInformationDialogTemplate';
  static GanttSheetGridlineDialogTemplate: string =
    'GanttSheetGridlineDialogTemplate';
  static GanttSheetZoomDialogTemplate: string = 'GanttSheetZoomDialogTemplate';
  static GanttSheetFindDialogTemplate: string = 'GanttSheetFindDialogTemplate';
  static GanttSheetReplaceDialogTemplate: string =
    'GanttSheetReplaceDialogTemplate';
  static GanttSheetMoveForwardDialogTemplate: string =
    'GanttSheetMoveForwardDialogTemplate';
  static GanttSheetMoveBackDialogTemplate: string =
    'GanttSheetMoveBackDialogTemplate';
  static GanttSheetSortDialogTemplate: string = 'GanttSheetSortDialogTemplate';
  static GanttSheetChangeWorkingTimeDialog: string =
    'GanttSheetChangeWorkingTimeDialog';
  static GanttSheetCreateNewCalendarDialog: string =
    'GanttSheetCreateNewCalendarDialog';
  static GanttSheetWorkWeekDetailsDialog: string =
    'GanttSheetWorkWeekDetailsDialog';
  static ReportSheetSplitSettingDialog: string =
    'reportSheetSplitSettingDialog';
  static CustomizeThemeColorsDialog: string = 'CustomizeThemeColorsDialog';
  static CustomizeThemeFontsDialog: string = 'CustomizeThemeFontsDialog';
  static TabStyleSettingDialogTemplate: string =
    'TabStyleSettingDialogTemplate';
  static TabStateManagerTemplate: string = 'TabStateManagerTemplate';
  static FileUploadCellTypeTemplate: string = 'FileUploadCellTypeTemplate';
  static DataObjectCellTypeDialogTemplate: string =
    'dataObjectCellTypeDialogTemplate';
  static BuiltInFileIconsDialogTemplate: string =
    'BuiltInFileIconsDialogTemplate';
  static DocumentPropertiesDialogTemplate: string =
    'DocumentPropertiesDialogTemplate';
  static TableSheetGroupFieldSetting: string = 'TableSheetGroupFieldSetting';
  static GanttDefaultModeDialog: string = 'GanttDefaultModeDialog';
  static ReportSheetWizardLocationTemplate: string =
    'ReportSheetWizardLocationTemplate';
  static PivotTableChangeDataSourceTemplate: string =
    'PivotTableChangeDataSourceTemplate';
  static CommandPaletteTemplate: string = 'CommandPaletteTemplate';
  static TransFormCellsTemplate: string = 'TransFormCellsTemplate';
  static DataBindingEditorTemplate: string = 'DataBindingEditorTemplate';
  static ReportSheetTemplateRangePanelTemplate: string =
    'ReportSheetTemplateRangePanelTemplate';
  static CustomSortDialogEditor: string = 'CustomSortDialogEditor';
  static GoalSeekDialogTemplate: string = 'GoalSeekDialogTemplate';
  static GoalSeekStatusDialogTemplate: string = 'GoalSeekStatusDialogTemplate';
  static DataTableDialogTemplate: string = 'DataTableDialogTemplate';
  static ScenarioSummaryDialogTemplate: string =
    'ScenarioSummaryDialogTemplate';
  static CreateNamedCellTemplateDialogTemplate: string =
    'createNamedCellTemplateDialogTemplate';
  static ModifyNamedCellTemplateDialogTemplate: string =
    'modifyNamedCellTemplateDialogTemplate';
}
