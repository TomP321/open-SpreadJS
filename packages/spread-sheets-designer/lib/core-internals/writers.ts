import type {
  Style,
  SheetArea,
  Worksheet,
  Hyperlink,
} from './contract-types.ts';
import { extendView } from './view-helpers.ts';
import type { GC } from '@mescius/spread-sheets';

/* ---------------------------------------------- relaxed-argument views --- */

/**
 * `Worksheet.setStyle` viewed with the arguments the contract allows: a `Style` value
 * only — the trial (and since TASK 134, ours) ignores anything that is not a `Style`
 * instance (probe `A.setStyle_plain`). Our own style layers write plain records through
 * the core's internal `Worksheet.setStyleRecord` instead.
 */
export interface StyleWriter {
  setStyle(
    row: number,
    col: number,
    value: Style | null,
    sheetArea?: SheetArea,
  ): void;
  /** Internal lenient entry: merges a plain style record into a fresh `Style`. */
  setStyleRecord(
    row: number,
    col: number,
    value: Style | Partial<Style> | null,
    sheetArea?: SheetArea,
  ): void;
}
export function styleWriter(sheet: Worksheet): StyleWriter & Worksheet {
  return extendView<StyleWriter, Worksheet>(sheet);
}

/** `Worksheet.setHyperlink` viewed with the `null` our core accepts to remove a link. */
export interface HyperlinkWriter {
  setHyperlink(
    row: number,
    col: number,
    value: Hyperlink | null,
    sheetArea?: SheetArea,
  ): void;
}
export function hyperlinkWriter(sheet: Worksheet): HyperlinkWriter & Worksheet {
  return extendView<HyperlinkWriter, Worksheet>(sheet);
}

/**
 * A plain border record in the trial's serialized shape. `Range.setBorder` is contracted to take a
 * `LineBorder` instance; the core style layer stores whatever value it is handed and serializes it
 * verbatim, so the designer can write the trial's exact `borderBottom: {style: 1}` record
 * (TASK 77 probe — the List Formulas report header border serializes no color).
 */
export interface BorderRecord {
  style?: number;
  color?: string;
  dashStyle?: number;
}
export interface RangeWriter {
  setBorder(
    value: BorderRecord | GC.Spread.Sheets.LineBorder,
    options: {
      all?: boolean;
      outline?: boolean;
      inside?: boolean;
      innerHorizontal?: boolean;
      innerVertical?: boolean;
      top?: boolean;
      left?: boolean;
      right?: boolean;
      bottom?: boolean;
    },
  ): void;
}
/** Works on `Range` and on the `CellRange` the contract types `sheet.getRange` as returning. */
export function rangeWriter<R extends object>(range: R): RangeWriter & R {
  return extendView<RangeWriter, R>(range);
}

/** `Worksheet.rowFilter` viewed with the `null` our core accepts to remove the filter. */
export interface RowFilterWriter {
  rowFilter(value: GC.Spread.Sheets.Filter.RowFilterBase | null): unknown;
}
export function rowFilterWriter(sheet: Worksheet): RowFilterWriter & Worksheet {
  return extendView<RowFilterWriter, Worksheet>(sheet);
}
