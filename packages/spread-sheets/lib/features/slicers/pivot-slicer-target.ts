import type { Worksheet } from '../../worksheet.ts';

/** The workbook-wide pivot-slicer cache id the trial writes into `slicerCaches`. */
export const PIVOT_SLICER_CACHE_ID = 100000000;

/** The pivot-side surface a slicer talks to (duck-typed to avoid an import cycle). */
export interface PivotSlicerTarget {
  name(): string;
  _slicerFieldItems(field: string): { key: string; text: string }[];
  _timelineDates(field: string): number[];
  _setSlicerSelection(field: string, keys: readonly string[] | null): void;
  _setTimelineSelection(
    field: string,
    range: { from: string; to: string } | null,
  ): void;
  _slicerItemHasData(field: string, key: string, exceptField: string): boolean;
}

/** Resolve a pivot table by name from the worksheet (structural). */
export function findPivotTarget(
  sheet: Worksheet | undefined,
  name: string,
): PivotSlicerTarget | undefined {
  // The structural lookup avoids a dependency on the concrete pivot manager.
  const holder = sheet as unknown as {
    pivotTables?: { get(n: string): PivotSlicerTarget | undefined };
  };
  return holder.pivotTables?.get(String(name)) ?? undefined;
}
