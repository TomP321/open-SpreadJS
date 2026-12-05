import { CustomPivotTableThemeManager } from './theme.ts';
import type { Style } from '../primitives.ts';
import type { PivotTable } from './pivot-table.ts';
/** Worksheet surface the pivot needs (structural typing avoids the import cycle). */
/** The slicer members the pivot side uses (implemented by `GC.Spread.Sheets.Slicers.Slicer`). */
/** The pivot-side slicer members (`PivotTableItemSlicer` adds them at runtime). */
export interface SlicerLike {
  _connectPivot?(pivot: object): void;
  _disconnectPivot?(pivot: object): void;
  _connectedPivots?(): object[];
  _connectedPivotNames?(): string[];
  _refreshFromPivot?(): void;
  _resyncFromPivot?(): void;
}

export interface PivotSheet {
  name(): string;
  parent?: {
    getSheetFromName(name: string): unknown;
    customPivotTableThemes?: CustomPivotTableThemeManager;
  } & object;
  getValue(row: number, col: number): unknown;
  setValue(row: number, col: number, value: unknown, sheetArea?: number): void;
  setStyle(
    row: number,
    col: number,
    style: Style | null,
    sheetArea?: number,
  ): void;
  setFormatter?(
    row: number,
    col: number,
    formatter: string,
    sheetArea?: number,
  ): void;
  _emit(type: string, info: Record<string, unknown>): void;
  _invalidate?(): void;
  suspendPaint?(): void;
  resumePaint?(): void;
  tables?: {
    findByName(name: string):
      | {
          range(): {
            row: number;
            col: number;
            rowCount: number;
            colCount: number;
          };
        }
      | null
      | undefined;
  };
  /** The sheet's pivot manager (`worksheet.pivotTables`) once the sheet is attached to a workbook. */
  pivotTables?: {
    _rename(oldName: string, newName: string): void;
    _attach(p: PivotTable): void;
    _detach(p: PivotTable): void;
  };
  /** The sheet's slicer collection (`worksheet.slicers`), structurally typed here. */
  slicers?: {
    all(): SlicerLike[];
    get(name: string): SlicerLike | undefined;
  };
  getColumnWidth?(col: number): number | undefined;
  setColumnWidth?(col: number, width: number): void;
}
