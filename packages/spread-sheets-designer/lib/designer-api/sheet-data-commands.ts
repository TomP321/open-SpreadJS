import type { GC } from '@mescius/spread-sheets';
import type { DesignerShape, Worksheet } from '../core-internals.ts';
import type { DialogData } from './dialog-contracts.ts';

export interface DesignerSheetDataCommands {
  /* PivotTable UI (TASK 47). */
  hasActivePivot(): boolean;
  activePivot(): GC.Spread.Pivot.PivotTable | null;
  showInsertPivotTable(): void;
  showChangeDataSource(): void;
  showMovePivotTable(): void;
  showPivotFieldSettings(fieldName: string): void;
  showValueFieldSettings(fieldName: string): void;
  showPivotTableOptions(): void;
  showPivotGrouping(): void;
  /* TASK 77: PivotTable Analyze ▸ Fields, Items & Sets dialogs (Calculated Field / Calculated
   * Item / Solve Order) and the Show Report Filter Pages confirmation. */
  showCalculatedField(): void;
  showCalculatedItem(): void;
  showCalcItemSolveOrder(): void;
  showReportFilterPages(): void;
  showHyperlink(): void;
  showInsertFunction(): void;
  openFunctionArguments(name: string): void;
  showNameManager(): void;
  showGoTo(): void;
  showGoToSpecial(): void;
  showSeries(): void;
  /** Remember a defined name for the name box (trial: the clicked name stays until the active cell moves). */
  setNameBoxSelection(name: string, row: number, col: number): void;
  getNameBoxSelection(): { name: string; row: number; col: number } | null;
  showNewName(previousId?: string): void;
  showDataValidation(): void;
  showSort(): void;
  showRemoveDuplicates(): void;
  /** TASK 108: the Group.../Ungroup... outline dialog. */
  showGroupDialog(kind: 'group' | 'ungroup'): void;
  showTextToColumns(): void;
  showSubtotal(): void;
  showAutoOutline(): void;
  showCircleInvalidData(): void;
  showClearInvalidCircles(): void;
  showGoalSeek(): void;
  showZoom(): void;
  showProtectSheet(sheet?: Worksheet): void;
  showUnprotectSheet(sheet?: Worksheet): void;
  showProtectWorkbook(): void;
  showConfirmPassword(done: (password: string | null) => void): void;
  showFormatComment(): void;
  showInsertPicture(): void;
  showMoveOrCopySheet(sheet?: Worksheet): void;
  showUnhideSheet(): void;
  showDimensionDialog(axis: 'row' | 'column'): void;
  showSettings(command: string): void;
  showSheetSettings(command: string): void;
  showBuiltInFileIcons(): void;
  showTabStyleSettings(): void;
  showCameraDialog(): void;
  showBarcodeDialog(): void;
  showSparklineDialog(sparklineFunction: string): void;
  showShapeLinkDialog(): void;
  showShapeSizeDialog(shape: DesignerShape | undefined): void;
  showChangeChartTypeDialog(chart: GC.Spread.Sheets.Charts.Chart): void;
  showSelectDataDialog(chart: GC.Spread.Sheets.Charts.Chart): void;
  showMoveChartDialog(chart: GC.Spread.Sheets.Charts.Chart | null): void;
  showDefaultDimensionDialog(axis: 'row' | 'column'): void;
  showInsertSlicerDialog(): void;
  showChartCommandDialog(
    kind: 'changeChartType' | 'selectData' | 'moveChart',
  ): void;
  showFormatChartAreaDialog(chart: GC.Spread.Sheets.Charts.Chart): void;
  openFind(mode: 'find' | 'replace', searchText?: string): void;
  openThemeMenu(command: string): void;
  insertFormula(formula: string): void;
  deleteName(id: string): void;
  confirmDeleteName(id: string): void;
  removeSubtotalsNow(data?: DialogData): void;
  navigateComment(direction: number): void;
  ensureStructureEditable(): boolean;
  readonly workbookStructureProtected: boolean;
}
