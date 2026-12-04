/** Per-workbook pivot cache id counter (the trial numbers them 1..N). */
const cacheIds = new WeakMap<object, number>();
export function nextCacheId(workbook: object | undefined): number {
  if (!workbook) return 1;
  const current = cacheIds.get(workbook) ?? 0;
  const next = current + 1;
  cacheIds.set(workbook, next);
  return next;
}
