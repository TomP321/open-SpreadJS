/**
 * Nomi usati per registrare gli handler di workbook e fogli di lavoro.
 * Il catalogo include nomi per funzionalità opzionali; la sola presenza di un nome
 * non garantisce che ogni operazione associata emetta un evento.
 */
export class Events {
  static ActiveSheetChanged = 'ActiveSheetChanged';
  static ActiveSheetChanging = 'ActiveSheetChanging';
  static BeforePrint = 'BeforePrint';
  static ButtonClicked = 'ButtonClicked';
  static CalculationProgress = 'CalculationProgress';
  static CellChanged = 'CellChanged';
  static CellClick = 'CellClick';
  static CellDoubleClick = 'CellDoubleClick';
  static ClipboardChanged = 'ClipboardChanged';
  static ClipboardChanging = 'ClipboardChanging';
  static ClipboardPasted = 'ClipboardPasted';
  static ClipboardPasting = 'ClipboardPasting';
  static CollaborationEndRedo = 'CollaborationEndRedo';
  static CollaborationEndUndo = 'CollaborationEndUndo';
  static CollaborationStartRedo = 'CollaborationStartRedo';
  static CollaborationStartUndo = 'CollaborationStartUndo';
  static ColumnChanged = 'ColumnChanged';
  static ColumnChanging = 'ColumnChanging';
  static ColumnWidthChanged = 'ColumnWidthChanged';
  static ColumnWidthChanging = 'ColumnWidthChanging';
  static CommentChanged = 'CommentChanged';
  static CommentRemoved = 'CommentRemoved';
  static CommentRemoving = 'CommentRemoving';
  static DataFetchCompleted = 'DataFetchCompleted';
  static DragDropBlock = 'DragDropBlock';
  static DragDropBlockCompleted = 'DragDropBlockCompleted';
  static DragFillBlock = 'DragFillBlock';
  static DragFillBlockCompleted = 'DragFillBlockCompleted';
  static DragMerged = 'DragMerged';
  static DragMerging = 'DragMerging';
  static EditChange = 'EditChange';
  static EditEnded = 'EditEnded';
  static EditEnding = 'EditEnding';
  static EditorStatusChanged = 'EditorStatusChanged';
  static EditStarting = 'EditStarting';
  static EnterCell = 'EnterCell';
  static FloatingObjectChanged = 'FloatingObjectChanged';
  static FloatingObjectLoaded = 'FloatingObjectLoaded';
  static FloatingObjectRemoved = 'FloatingObjectRemoved';
  static FloatingObjectRemoving = 'FloatingObjectRemoving';
  static FloatingObjectSelectionChanged = 'FloatingObjectSelectionChanged';
  static FormControlButtonClicked = 'FormControlButtonClicked';
  static FormControlValueChanged = 'FormControlValueChanged';
  static InvalidOperation = 'InvalidOperation';
  static LeaveCell = 'LeaveCell';
  static LeftColumnChanged = 'LeftColumnChanged';
  static OutlineColumnCheckStatusChanged = 'OutlineColumnCheckStatusChanged';
  static PermissionChanged = 'PermissionChanged';
  static PictureChanged = 'PictureChanged';
  static PictureSelectionChanged = 'PictureSelectionChanged';
  static PivotTableChanged = 'PivotTableChanged';
  static PivotTableChanging = 'PivotTableChanging';
  static RangeChanged = 'RangeChanged';
  static RangeFilterCleared = 'RangeFilterCleared';
  static RangeFilterClearing = 'RangeFilterClearing';
  static RangeFiltered = 'RangeFiltered';
  static RangeFiltering = 'RangeFiltering';
  static RangeGroupStateChanged = 'RangeGroupStateChanged';
  static RangeGroupStateChanging = 'RangeGroupStateChanging';
  static RangeSorted = 'RangeSorted';
  static RangeSorting = 'RangeSorting';
  static ReportGenerationStageChanged = 'ReportGenerationStageChanged';
  static ReportSheetDataChanged = 'ReportSheetDataChanged';
  static ReportSheetDataChanging = 'ReportSheetDataChanging';
  static ReportSheetRecordsSubmitted = 'ReportSheetRecordsSubmitted';
  static ReportSheetRecordsSubmitting = 'ReportSheetRecordsSubmitting';
  static RowChanged = 'RowChanged';
  static RowChanging = 'RowChanging';
  static RowHeightChanged = 'RowHeightChanged';
  static RowHeightChanging = 'RowHeightChanging';
  static RowOperation = 'RowOperation';
  static ScenarioChanged = 'ScenarioChanged';
  static ScenarioChanging = 'ScenarioChanging';
  /** Emesso quando la selezione cambia per interazione dell'utente, non con una chiamata diretta a setSelection. */
  static SelectionChanged = 'SelectionChanged';
  /** Segnala una selezione interattiva in corso; imposta il flag cancel dell'evento per impedirla. */
  static SelectionChanging = 'SelectionChanging';
  static ShapeChanged = 'ShapeChanged';
  static ShapeRemoved = 'ShapeRemoved';
  static ShapeRemoving = 'ShapeRemoving';
  static ShapeSelectionChanged = 'ShapeSelectionChanged';
  static SheetChanged = 'SheetChanged';
  static SheetChanging = 'SheetChanging';
  static SheetMoved = 'SheetMoved';
  static SheetMoving = 'SheetMoving';
  static SheetNameChanged = 'SheetNameChanged';
  static SheetNameChanging = 'SheetNameChanging';
  static SheetTabClick = 'SheetTabClick';
  static SheetTabDoubleClick = 'SheetTabDoubleClick';
  static SlicerChanged = 'SlicerChanged';
  static SparklineChanged = 'SparklineChanged';
  static TableColumnsChanged = 'TableColumnsChanged';
  static TableFilterCleared = 'TableFilterCleared';
  static TableFilterClearing = 'TableFilterClearing';
  static TableFiltered = 'TableFiltered';
  static TableFiltering = 'TableFiltering';
  static TableResized = 'TableResized';
  static TableResizing = 'TableResizing';
  static TableRowsChanged = 'TableRowsChanged';
  static TableSheetFilterCleared = 'TableSheetFilterCleared';
  static TableSheetFilterClearing = 'TableSheetFilterClearing';
  static TableSheetFiltered = 'TableSheetFiltered';
  static TableSheetFiltering = 'TableSheetFiltering';
  static TableSheetSortCleared = 'TableSheetSortCleared';
  static TableSheetSortClearing = 'TableSheetSortClearing';
  static TableSheetSorted = 'TableSheetSorted';
  static TableSheetSorting = 'TableSheetSorting';
  static ThreadedCommentChanged = 'ThreadedCommentChanged';
  static ThreadedCommentChanging = 'ThreadedCommentChanging';
  static TopRowChanged = 'TopRowChanged';
  static TouchToolStripOpening = 'TouchToolStripOpening';
  static UserFormulaEntered = 'UserFormulaEntered';
  static UserMentioned = 'UserMentioned';
  static UserMentioning = 'UserMentioning';
  static ValidationError = 'ValidationError';
  static ValueChanged = 'ValueChanged';
  static ViewZoomed = 'ViewZoomed';
  static ViewZooming = 'ViewZooming';
  // TASK 134 battery 6 probe `batt6.eventNames` / `batt6b.bound`: the trial's runtime
  // Events object exposes these names beyond the public d.ts; real apps bind them
  // (WorksheetDataChanged, ActiveCellChanged, WorkbookUndo/Redo show up in official
  // samples), so our enum covers the same vocabulary.
  static ActiveCellChanged = 'ActiveCellChanged';
  static AfterFromSnapshot = 'AfterFromSnapshot';
  static BeforeDragDrop = 'BeforeDragDrop';
  static ChartClicked = 'ChartClicked';
  static DataChartClicked = 'DataChartClicked';
  static DrawingElementZIndexChanged = 'DrawingElementZIndexChanged';
  static DropdownSpreadKeyboardEnter = 'DropdownSpreadKeyboardEnter';
  static DropdownSpreadMouseClick = 'DropdownSpreadMouseClick';
  static DropdownSpreadTouchTap = 'DropdownSpreadTouchTap';
  static EditEnd = 'EditEnd';
  static EditStarted = 'EditStarted';
  static FloatingElementSelected = 'FloatingElementSelected';
  static FormulaTextboxEditEnded = 'FormulaTextboxEditEnded';
  static FormulaTextboxEditStarted = 'FormulaTextboxEditStarted';
  static FormulaTextBoxCaretChanged = 'FormulaTextBoxCaretChanged';
  static FormulaTextBoxTextChanged = 'FormulaTextBoxTextChanged';
  static FormulaTextBoxUpdatePosition = 'FormulaTextBoxUpdatePosition';
  static HyperlinkOpening = 'HyperlinkOpening';
  static PasteEnd = 'PasteEnd';
  static PivotTableAdded = 'PivotTableAdded';
  static PivotTableFormatClick = 'PivotTableFormatClick';
  static ProgressChanged = 'ProgressChanged';
  static ReportPaginationPageChanged = 'ReportPaginationPageChanged';
  static ReportPaginationSettingChanged = 'ReportPaginationSettingChanged';
  static ReportSheetModeChanged = 'ReportSheetModeChanged';
  static ReportSheetTemplateRangeChanged = 'ReportSheetTemplateRangeChanged';
  static SheetTabAllSheetsListContextMenuOpened =
    'SheetTabAllSheetsListContextMenuOpened';
  static SheetTabAllSheetsListContextMenuOpening =
    'SheetTabAllSheetsListContextMenuOpening';
  static TableSheetColHeaderRowCountChanged =
    'TableSheetColHeaderRowCountChanged';
  static TableSheetGroupFieldSetting = 'TableSheetGroupFieldSetting';
  static UserZooming = 'UserZooming';
  static WorkbookRedo = 'WorkbookRedo';
  static WorkbookUndo = 'WorkbookUndo';
  static WorksheetDataChanged = 'WorksheetDataChanged';
  // Runtime-internal names the trial also exposes on Events (probe `batt6.eventNames`);
  // apps do not bind them, they keep the vocabulary aligned.
  static ActiveSheetChangedInternal = 'ActiveSheetChangedInternal';
  static ActiveSheetChangingInternal = 'ActiveSheetChangingInternal';
  static CustomNameChangedInternal = 'CustomNameChangedInternal';
  static EnterCellInternal = 'EnterCellInternal';
  static InternalSelectionChanging = 'InternalSelectionChanging';
  static ScenarioChangedInternal = 'ScenarioChangedInternal';
  static SelectionChangedForPresenceInternal =
    'SelectionChangedForPresenceInternal';
  static ShapeDoubleClickInternal = 'ShapeDoubleClickInternal';
  static SheetBackgroundChangedInternal = 'SheetBackgroundChangedInternal';
  static ZoomChangedInternal = 'ZoomChangedInternal';
  static SheetOptionsChangedInternal = 'SheetOptionsChangedInternal';
  static ShapeDragEndedInternal = 'ShapeDragEndedInternal';
  static ShapeDragStartedInternal = 'ShapeDragStartedInternal';
  static ThreadedCommentChangedInternal = 'ThreadedCommentChangedInternal';
  static WorkbookOptionsChangedInternal = 'WorkbookOptionsChangedInternal';
}
