import type { Worksheet } from './contract-types.ts';
import { extendView } from './view-helpers.ts';

/* ---------------------------------------------------------- pivot views --- */

/**
 * `sheet.pivotTables` viewed with what the Slicer gallery and the context menu
 * read: `getRange()` reports the `page` header block as `null` when the pivot
 * has no report filter, and the source-field records carry the trial's
 * `caption`/`fieldName` (the contract's `ISourceFieldInfo` lists only `name`).
 */
export interface PivotSourceFieldView {
  name?: string;
  caption?: string;
  fieldName?: string;
}
export interface PivotTableView {
  name(): string;
  getRange(): {
    page?: {
      row: number;
      col: number;
      rowCount: number;
      colCount: number;
    } | null;
    content: { row: number; col: number; rowCount: number; colCount: number };
  };
  getSourceFields?(): PivotSourceFieldView[];
}
export interface PivotTableManagerView {
  all(): PivotTableView[];
}
export function pivotTablesOf(sheet: Worksheet): PivotTableManagerView {
  // A plain mock sheet (unit tests) may omit the pivot add-on entirely.
  const manager = sheet.pivotTables;
  return manager === undefined
    ? { all: () => [] }
    : extendView<PivotTableManagerView, typeof manager>(manager);
}

/** `sheet.slicers.add` viewed with the plain `{x,y}` position our core accepts (the contract types the `position` parameter as a `Point` instance). */
export interface SlicerView {
  position?(value?: { x: number; y: number }): unknown;
}
export interface SlicerCollectionWriter {
  add(
    name: string,
    target: string,
    item: string,
    style?: unknown,
    type?: unknown,
  ): SlicerView;
}
export function slicerWriter(
  sheet: Worksheet,
): SlicerCollectionWriter & Worksheet['slicers'] {
  return extendView<SlicerCollectionWriter, Worksheet['slicers']>(
    sheet.slicers,
  );
}
