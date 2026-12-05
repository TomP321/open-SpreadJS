import { PivotTable } from './pivot-table.ts';
import { PivotTableLayoutType } from './types.ts';
import { lettersToIndex } from './source.ts';
import type { ManagerState } from './manager-state.ts';
import { nextCacheId } from './manager-cache-id.ts';
import { entryToOptions } from './manager-restore-options.ts';
function cacheToSource(
  cache: Record<string, unknown> | undefined,
): string | undefined {
  if (!cache) return undefined;
  if (cache.sourceName) return '=' + String(cache.sourceName);
  if (cache.sheet && cache.ref)
    return `${String(cache.sheet)}!${String(cache.ref)}`;
  return undefined;
}
export function restorePivotTable(
  this: ManagerState,
  entry: Record<string, unknown>,
  cache: Record<string, unknown> | undefined,
): PivotTable | undefined {
  const name = String(entry.name ?? '');
  if (!name || this.findByName(name)) return undefined;
  const source = cacheToSource(cache);
  const ref = /^(.+!)?([A-Za-z]+)(\d+)/.exec(String(entry.ref ?? 'A1'));
  const col = ref ? lettersToIndex(ref[2]!) : 0;
  const row = ref ? Number(ref[3]) - 1 : 0;
  // Trial layout semantics in the JSON: no flags = compact, fields with
  // `compact:false` = outline, fields additionally `outline:false` = tabular.
  // The legacy JSON fields array is an unchecked list of field descriptors.
  const fieldEntries = Array.isArray(entry.fields)
    ? (entry.fields as Record<string, unknown>[])
    : [];
  let layoutType: PivotTableLayoutType = PivotTableLayoutType.compact;
  if (fieldEntries.some((f) => f.outline === false))
    layoutType = PivotTableLayoutType.tabular;
  else if (fieldEntries.some((f) => f.compact === false))
    layoutType = PivotTableLayoutType.outline;
  const theme =
    String(entry.styleName ?? '')
      .replace(/^PivotStyle/i, '')
      .toLowerCase() || 'light0';
  const options = entryToOptions(entry);
  const table = new PivotTable(
    name,
    this.sheet,
    row,
    col,
    layoutType,
    theme,
    options,
  );
  const cacheId = Number(entry.cacheId) || nextCacheId(this.sheet.parent);
  table._setCacheId(cacheId);
  this.tables.push(table);
  try {
    table._init(source ?? '', row, col);
    table._restoreFields(entry, cache);
  } catch {
    this.tables = this.tables.filter((item) => item !== table);
    throw new Error('invalid pivot table entry');
  }
  table._resyncSlicers();
  table._apply(); // slicer selections were pushed while the pivot was still building
  return table;
}
