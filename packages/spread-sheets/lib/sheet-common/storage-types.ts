import type { Style, Range } from '../primitives.ts';
import type { CellStore } from '../structures.ts';

export interface CellData {
  value?: unknown;
  formula?: string;
  arrayFormula?: { rowCount: number; colCount: number };
  /** Per-cell style record: a named-style string, or the compacted/frozen internal
   *  style record (TASK 79) handed to the public API as a fresh `Style` view on read. */
  style?: Style | string;
  tag?: unknown;
  bindingPath?: string;
  defaultValue?: unknown;
  altText?: unknown;
  hyperlink?: unknown;
  validator?: unknown;
}

export interface AreaData {
  cells: CellStore<CellData>;
  rowStyles: Map<number, Style | string>;
  colStyles: Map<number, Style | string>;
  defaultStyle: Style;
  spans: Range[];
  tag?: unknown;
  /** TASK 139: set by `fromJSON` when the input data block omits `defaultDataNode` (see worksheetFromJSON). */
  omitDefaultNode?: boolean;
  /** TASK 139: trial-visible per-row default-data nodes created by the `fill` command (serializes as `defaultData[row]`). */
  rowDefaults?: Map<number, Record<string, unknown>>;
}

export interface DirtyCell {
  row: number;
  col: number;
  oldValue: unknown;
  newValue: unknown;
}
