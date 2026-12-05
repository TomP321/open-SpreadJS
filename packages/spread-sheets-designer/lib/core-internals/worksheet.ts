import type { SheetArea, Workbook, Worksheet } from './contract-types.ts';
import type { ClipboardSource, SelectionRange } from './selection-types.ts';
import type { SheetView } from './sheet-view.ts';
import { extendView } from './view-helpers.ts';

/** Internal worksheet members the designer commands call. */
export interface SheetInternals {
  /** Write one style property onto a cell's own style (the ribbon applyStyle primitive). */
  _setStyleProperty(
    row: number,
    col: number,
    property: string,
    value: unknown,
    sheetArea?: SheetArea,
  ): void;
  /** Insert-cell/delete-cell shift over a column band, adjusting formula references pointing into it. */
  _shiftRowsInColumns(
    row: number,
    count: number,
    colStart: number,
    colEnd: number,
    remove: boolean,
  ): void;
  /** Row-band mirror of `_shiftRowsInColumns`. */
  _shiftColumnsInRows(
    col: number,
    count: number,
    rowStart: number,
    rowEnd: number,
    remove: boolean,
  ): void;
  /** Core clipboard state of the sheet (designer Paste / Insert Cut Cells menus read it). */
  _clipboardMode(): 'none' | 'copy' | 'cut';
  /** Last `sortRange` result serialized as the sheet's `sortState` (trial parity, TASK 75). */
  sortStateValue: Record<string, unknown> | null | undefined;
  _clipboardSource(): ClipboardSource | null;
  _clipboardClear(): void;
  /** Copy/cut the current selection through the interaction controller (ribbon Copy/Cut). */
  _clipboardCopy(cut: boolean): void;
  /** Last used-range cell, `{ row: -1, col: -1 }`-style when the sheet is empty. */
  _usedRange(): { row: number; col: number };
  /** Fill-copy style record for a source cell (trial parity, TASK 75). */
  _fillStyleRecord(row: number, col: number): Record<string, unknown>;
  /** Re-base a formula's relative references by the given row/column delta. */
  _translateFormula(formula: string, rows: number, columns: number): string;
  /** Row and column indexes with a manual page break. */
  _manualPageBreaks(): { rows: number[]; cols: number[] };
  /** Renderer view of the workbook (pixel scroll/zoom the draw overlay maps pointer events through). */
  _view(): SheetView | undefined;
  /** Array-formula range covering the cell (TASK 91: the formula bar shows `{=...}` for these), undefined otherwise. */
  _arrayFormula(
    row: number,
    col: number,
  ): { rowCount: number; colCount: number } | undefined;
  /** Last `backgroundImage()` call: source plus layout/paintOrder options. */
  getBackgroundImageInfo(): {
    backgroundImage: string | null;
    option: {
      layout?: 'repeat' | 'none';
      paintOrder?: 'normal' | 'over-content';
    };
  };
  /** `backgroundImage` viewed with the `null` our core accepts to remove the image (the contract types the value `string`). */
  backgroundImage(
    value: string | null,
    option?: {
      layout?: 'repeat' | 'none';
      paintOrder?: 'normal' | 'over-content';
    },
  ): void;
  /** Merged span covering a cell (the base of `Range`), null when the cell is not merged. */
  getSpan(
    row: number,
    col: number,
    sheetArea?: SheetArea,
  ): SelectionRange | null;
  /** Multi-range user selection with the active cell inside (Go To Special selects scattered strips). */
  _setUserSelections(ranges: SelectionRange[], row: number, col: number): void;
  /** Interaction-driven single-range selection: fires `SelectionChanged` with `byUser: true` (TASK 70). */
  _userSetSelection(
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
  ): void;
  /** Interaction-driven active-cell move: fires the selection events with `byUser: true` (TASK 70). */
  _userSetActiveCell(row: number, col: number): void;
  /** Raw frozen-pane state the public API exposes no getter for (the Sheet Settings dialog reads it). */
  readonly settings?: Record<string, unknown>;
  /** Tab color: implemented by our core; not listed in the contract yet. */
  tabColor(value?: string | null): string | undefined;
  /** Indicator options of the Outline Column dialog (designer-side sheet state; the contract lists no member for it). */
  outlineColumnOptions?: Record<string, unknown>;
  /** Default row height of the sheet (Standard Height dialog reads it; the contract only lists the `defaults.rowHeight` record). */
  getDefaultRowHeight(): number;
  /** Workbook the sheet belongs to (implemented by our core; the contract lists no such member).
   *  Read for the workbook-default font when materialising the cleared-cell style record (TASK 75). */
  parent?: Workbook;
}

/** Typed view of a worksheet's non-contract members (same object, broader type). */
export function internals(sheet: Worksheet): SheetInternals & Worksheet {
  return extendView<SheetInternals, Worksheet>(sheet);
}
