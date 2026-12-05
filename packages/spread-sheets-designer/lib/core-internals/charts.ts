import type { GC } from '@mescius/spread-sheets';
import type { Worksheet, GCRoot } from './contract-types.ts';
import { extendView } from './view-helpers.ts';

/* ------------------------------------------------------- chart internals --- */

/**
 * Chart members our core implements beyond the contract (`toJSON` is listed by
 * the contract; `svgMarkup`, `data` and `chartAreaStyle` are not). `data` and
 * `chartAreaStyle` are getter/setter pairs like the shape paint accessors.
 */
export interface ChartInternals {
  /** Full chart JSON (Cut/Copy clipboard payload). */
  toJSON(): unknown;
  svgMarkup(): string;
  data(): { formula?: string } | undefined;
  data(value: { formula?: string }): unknown;
  chartAreaStyle(): { fill?: string; stroke?: string } | undefined;
  chartAreaStyle(value: { fill?: string; stroke?: string }): unknown;
  /** The parsed chartSpace payload our core keeps on the chart (Move Chart carries it over verbatim). */
  _space?: unknown;
  /** The sheet the chart lives on (the collection back-reference the designer needs to remove it). */
  _sheet?: GC.Spread.Sheets.Worksheet | null;
}

/** `sheet.charts` as our core implements it (z-order moves are not in the contract). */
export interface ChartCollectionInternals {
  all(): Array<GC.Spread.Sheets.Charts.Chart & ChartInternals>;
  bringForward(name: string): void;
  sendBackward(name: string): void;
  bringToFront(name: string): void;
  sendToBack(name: string): void;
}

export function chartsOf(
  sheet: Worksheet,
): ChartCollectionInternals & Worksheet['charts'] {
  return extendView<ChartCollectionInternals, Worksheet['charts']>(
    sheet.charts,
  );
}

/** One chart with the non-contract paint/serialization members (undefined in, undefined out). */
export function chartInternals(
  chart: GC.Spread.Sheets.Charts.Chart | undefined,
): (GC.Spread.Sheets.Charts.Chart & ChartInternals) | undefined {
  return chart === undefined
    ? undefined
    : extendView<ChartInternals, GC.Spread.Sheets.Charts.Chart>(chart);
}

/**
 * The `Charts` namespace: its `ChartType` enum is in the contract, but the
 * dialog tables look the type up by the runtime string name, so the designer
 * reads the table as a `Record<string, number>` of the same enum's values.
 */
export interface ChartsNamespaceExtras {
  ChartType: Record<string, number>;
}
export function chartsNamespace(
  gc: GCRoot,
): ChartsNamespaceExtras & GCRoot['Spread']['Sheets']['Charts'] {
  return extendView<
    ChartsNamespaceExtras,
    GCRoot['Spread']['Sheets']['Charts']
  >(gc.Spread.Sheets.Charts);
}
