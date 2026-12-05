import type { Workbook } from '../workbook.ts';

export function restorePivotTables(
  this: Workbook,
  json: Record<string, unknown>,
): void {
  // SSJSON stores both sections as name/id-keyed records; read them without normalizing.
  const caches = json.pivotCaches as
    Record<string, Record<string, unknown>> | undefined;
  const sheets = json.sheets as
    Record<string, Record<string, unknown>> | undefined;
  if (!caches || !sheets) return;
  for (const sheet of this.sheets) {
    const settings = sheets[sheet.name()];
    // Each pivot entry is a raw record consumed by the pivot restore routine.
    const entries =
      settings && Array.isArray(settings.pivotTables)
        ? (settings.pivotTables as Record<string, unknown>[])
        : [];
    for (const entry of entries) {
      const cache = caches[String(entry.cacheId)] ?? undefined;
      try {
        sheet.pivotTables._restore(entry, cache);
      } catch {
        // a broken entry must not fail the whole workbook load
      }
    }
  }
}
