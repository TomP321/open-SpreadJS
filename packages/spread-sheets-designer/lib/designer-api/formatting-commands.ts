import type { Style } from '../core-internals.ts';

export interface DesignerFormattingCommands {
  showPasteSpecial(): void;
  showFormatCells(tab?: string): void;
  /** The New Cell Style dialog's Format... button: opens Format Cells on top of the Style dialog,
   *  editing a working style draft (the dialog itself stays open); OK records the edits on the
   *  pending named style rather than writing to cells. The trial layers the two dialogs (TASK 111). */
  showCellStyleFormat(): void;
  /** @internal Working style edited by the New Cell Style dialog's Format... round-trip. */
  newCellStyleDraft: Style | undefined;
  /** @internal Style dialog name + open state preserved across the Format... round-trip. */
  _newCellStyleHandoff: boolean;
  /** @internal */ _newCellStylePendingName: string;
  showInsertCellsDialog(): void;
  showDeleteCellsDialog(): void;
  showCellTagDialog(row: number, col: number): void;
  showHeaderTag(axis: 'row' | 'col', index: number): void;
  showCornerTag(): void;
  showDefaultValueDialog(row: number, col: number): void;
  showRichTextDialog(row: number, col: number): void;
  showTransformCells(): void;
  showConvertTableDialog(table: string): void;
  showCreateCellTemplateDialog(): void;
  showOutlineColumnDialog(col?: number): void;
  showHeadersDialog(axis?: 'row' | 'col', index?: number): void;
  showNewCellStyleDialog(): void;
  createCustomCellStyle(name: string): void;
  /* TASK 65: Format Table gallery footers and the Cell Styles gallery's manager. */
  /** Working copy of the New Table Style dialog (kept across the Format... round-trip). */
  _tableStyleDraft:
    import('../dialogs/TableStyleDialogs.tsx').TableStyleDraft | undefined;
  /** Working copy of the Manage Cell States list (committed on OK). */
  _cellStatesDraft:
    import('../designer-custom-styles.ts').CellStatesDraft | null;
  showNewTableStyleDialog(): void;
  editTableStyleElement(key: string): void;
  clearTableStyleElement(key: string): void;
  /* TASK 93: the PivotTable Styles gallery's New Pivot Table Style... dialog. */
  _pivotStyleDraft:
    import('../designer-custom-styles.ts').PivotStyleDraft | undefined;
  showNewPivotTableStyleDialog(name?: string): void;
  editPivotStyleElement(key: string): void;
  clearPivotStyleElement(key: string): void;
  /* TASK 93: the gallery tile context menu (Duplicate... / Delete / Set As Default). */
  duplicatePivotTheme(name: string, builtIn?: boolean): void;
  deletePivotTheme(name: string): void;
  setDefaultPivotTheme(name: string): void;
  clearTableStyleOfSelection(): void;
  showManageCellStatesDialog(): void;
  addCellState(): void;
  removeCellState(): void;
  editCellStateStyle(): void;
  pickCellStateRange(): void;
  /* TASK 65 item 4: the conditional-formatting rule dialogs. */
  /** Draft of the New Formatting Rule dialog (kept across the Format... round-trip). */
  _conditionalRuleDraft:
    | import('../designer-conditional-formatting.ts').ConditionalRuleDraft
    | undefined;
  showNewFormattingRuleDialog(preset?: string): void;
  showConditionalRuleManager(): void;
  newConditionalRule(): void;
  editConditionalRule(index: number): void;
  duplicateConditionalRule(index: number): void;
  /** TASK 68: CF Rules Manager Apply/scope + reorder. */
  refreshConditionalRuleManager(scope?: string): void;
  moveConditionalRule(index: number, delta: number): void;
  deleteConditionalRule(index: number): void;
  toggleConditionalRuleStop(index: number, stop: boolean): void;
  editConditionalRuleStyle(): void;
  /** TASK 109: opens the trial's small dialog for one Conditional Format gallery item. */
  showQuickConditionalRuleDialog(
    kind: import('../dialogs/CfQuickRuleDialog.tsx').QuickRuleKind,
  ): void;
  /** TASK 109: the quick dialog's "Custom Format..." entry. */
  pickConditionalQuickRuleStyle(): void;
  showInsertTable(): void;
}
