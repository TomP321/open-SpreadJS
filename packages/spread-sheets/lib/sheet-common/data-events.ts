/**
 * TASK 134 battery 6 (probes `clear_style`, `span_add`, `setcolcount`, `batt6.setStyle`):
 * the trial announces structural model changes (clear masks, spans, row/column count,
 * style writes, binding) with a `WorksheetDataChanged` event carrying the storage `type`
 * name; span changes additionally carry `isClear`/`isAdd`/`range` and the `sheet`.
 */
export function _worksheetDataChanged(
  sheet: import('../worksheet.ts').Worksheet,
  type: string | undefined,
  extra?: Record<string, unknown>,
): void {
  // TASK 134 (`batt6.setDataSource`): a composite call (setDataSource resizing rows and
  // columns) announces itself as ONE `WorksheetDataChanged` on the trial — internal resizes
  // are deferred while the outer call is active.
  if (sheet._wdcDefer) {
    (sheet._wdcDeferred ??= []).push({ type, extra });
    return;
  }
  sheet._emit('WorksheetDataChanged', { type, ...extra });
}

/** Open/close a `WorksheetDataChanged` deferral window (see `_worksheetDataChanged`). */
export function _deferWorksheetDataChanged(
  sheet: import('../worksheet.ts').Worksheet,
  open: boolean,
): void {
  sheet._wdcDefer = (sheet._wdcDefer ?? 0) + (open ? 1 : -1);
  if (sheet._wdcDefer > 0) return;
  sheet._wdcDefer = 0;
  const deferred = sheet._wdcDeferred;
  sheet._wdcDeferred = undefined;
  if (!deferred || !deferred.length) return;
  const seen = new Set<string>();
  for (const entry of deferred) {
    const key = `${entry.type ?? ''}`;
    if (seen.has(key)) continue; // the trial reports one event per type per composite call
    seen.add(key);
    sheet._emit('WorksheetDataChanged', { type: entry.type, ...entry.extra });
  }
}
