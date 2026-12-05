import type { GC } from '@mescius/spread-sheets';
import { extendView } from './view-helpers.ts';
import type { GCRoot, Workbook } from './contract-types.ts';

/* ------------------------------------------------------- pivot internals --- */

/**
 * Internal pivot-table members the designer's Field Settings dialog round-trips
 * the number format through: our core stores the per-field format string behind
 * `_fieldFormatter` (the contract exposes no per-field format accessor).
 */
export interface PivotInternals {
  _fieldFormatter?(
    fieldName: string,
    formatter?: string | null,
  ): string | undefined;
}
export function pivotInternals(
  pivot: GC.Spread.Pivot.PivotTable,
): PivotInternals & GC.Spread.Pivot.PivotTable {
  return extendView<PivotInternals, GC.Spread.Pivot.PivotTable>(pivot);
}

/**
 * The `Spread.Pivot` namespace viewed with the entries the designer looks up by
 * string: `PivotPanel` (the built-in field-list panel the panel host mounts) and
 * `PivotTableThemes` (the built-in gallery the PivotTable Styles menu tiles, read
 * as a name -> theme record). Both are installed by the pivot add-on and are not
 * listed by the designer's core contract import.
 */
export interface PivotNamespaceExtras {
  PivotPanel?: unknown;
}
export function pivotNamespace(
  gc: GCRoot,
): PivotNamespaceExtras & GCRoot['Spread']['Pivot'] {
  return extendView<PivotNamespaceExtras, GCRoot['Spread']['Pivot']>(
    gc.Spread.Pivot,
  );
}

/**
 * One built-in pivot-table style as the PivotTable Styles gallery reads it. The
 * contract's `PivotTableThemes` exposes its entries as `static` class members
 * (not an indexable record), so the gallery enumerates the holder object and
 * reads each theme's `name()` / `toJSON()` through this view.
 */
export interface PivotThemeView {
  name(): string;
  toJSON(): Record<string, unknown>;
}
export function pivotTableThemes(
  gc: GCRoot,
): Record<string, PivotThemeView | undefined> {
  return extendView<
    Record<string, PivotThemeView | undefined>,
    GCRoot['Spread']['Pivot']['PivotTableThemes']
  >(gc.Spread.Pivot.PivotTableThemes);
}

/**
 * `Workbook.defaultPivotTableTheme` is declared with the single getter shape
 * `defaultPivotTableTheme(themeName?: string): PivotTableTheme | undefined` in the
 * contract; our core's setter overloads additionally accept a theme instance (set)
 * and `null` (clear) — the gallery's "Set As Default" / "Delete" flows (TASK 93).
 * One typed seam (TASK 95) instead of a per-call cast on the workbook.
 */
export interface DefaultThemeWorkbook {
  defaultPivotTableTheme?: (
    themeName?: GC.Spread.Pivot.PivotTableTheme | string | null,
  ) => GC.Spread.Pivot.PivotTableTheme | undefined;
}
export function defaultThemeWorkbook(
  workbook: Workbook,
): Workbook & DefaultThemeWorkbook {
  return extendView<DefaultThemeWorkbook, Workbook>(workbook);
}
