import type { Worksheet } from '../worksheet.ts';
import { serializedSparklineExs } from '../features/sparkline-ex.ts';
import { styleToJSON, type JsonRecord } from '../serialization.ts';
import { designerSerializationMode } from '../serialization-mode.ts';
import type { SerializationOptions } from '../sheet-common.ts';
import type { Workbook } from '../workbook.ts';
import { workbookState } from './state.ts';

export function serializeWorkbookFeatures(this: Workbook, result: JsonRecord, options: SerializationOptions): void {
  const state = workbookState(this);
  if (!options.ignoreStyle && state.namedStyles.size)
    {
    // TASK 119: one memo per `toJSON` pass — named styles are referenced by many cells, and
    // sharing the record is what the cell loop already does (see `worksheetToJSON`).
    const namedStyleCache = new WeakMap<object, Record<string, unknown>>();
    result.namedStyles = this.getNamedStyles().map((style) => styleToJSON(style, namedStyleCache));
  }
  // TASK 46: the trial add-on writes the resolved default theme objects; we keep the
  // core-only key layout (the keys appear only once a default theme is registered).
  // TASK 93 (trial parity): a default stored as a NAME serializes as the lower-case
  // name string ("medium2" / "my pivot style" — measured in the trial's toJSON()).
  const defaultThemes = state._resolvedDefaultThemes();
  if (defaultThemes.pivot) result.defaultPivotTableStyle = typeof state._defaultThemes.pivot === 'string' ? state._defaultThemes.pivot : defaultThemes.pivot.toJSON();
  if (defaultThemes.slicer) result.defaultSlicerStyle = defaultThemes.slicer.toJSON();
  if (defaultThemes.timeline) result.defaultTimelineStyle = defaultThemes.timeline.toJSON();
  if (state.names.size) result.names = this.getCustomNames().map((n) => n.toJSON('')); // TASK 134: workbook-scoped names get the trial's bare `!` qualification
  const templates = this.namedCellTemplates.all();
  if (templates.length) result.namedCellTemplates = Object.fromEntries(templates.map(template => [template.name!, template]));
  const external = state.externalRefs.toJSON();
  if (external) result.externalReference = external;
  const tabStyles = this.sheetTabStyles._toJSON();
  if (tabStyles) result.sheetTabStylesMap = tabStyles;
  const pivotCaches: Record<string, unknown> = {};
  for (const sheet of this.sheets)
    for (const table of (sheet as Partial<Worksheet>).pivotTables?._list() ?? []) {
      const cache = table._cacheJSON();
      pivotCaches[String(cache.cacheId)] = cache;
    }
  if (Object.keys(pivotCaches).length || designerSerializationMode()) result.pivotCaches = pivotCaches;
  const slicerCaches: unknown[] = [];
  for (const sheet of this.sheets)
    slicerCaches.push(...(sheet as Partial<Worksheet>).slicers?._toPivotCachesJSON?.() ?? []);
  if (slicerCaches.length) result.slicerCaches = slicerCaches;
  const sparklineExs = serializedSparklineExs(this);
  result.sparklineExs = sparklineExs.length ? sparklineExs : undefined;
}
