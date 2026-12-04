import type { Worksheet } from '../worksheet.ts';
import { Events } from '../events.ts';

export function zoom(sheet: Worksheet, value?: number): number | Worksheet {
    if (value === undefined) return Number(sheet.settings.zoomFactor);
    // Black-box parity (TASK 127 `.probe/t127`): the reference silently clamps to [0.25, 4] —
    // zoom(100) ends at 4, zoom(0)/zoom(-1)/zoom(0.01) end at 0.25 — coerces numeric strings
    // ("2" -> 2) and ignores non-finite values; it never throws. The user wheel gesture is not
    // bound by this floor (TASK 90 measured the trial wheel going to 0.1), so it uses
    // `_setZoomFactor` below.
    const factor = Number(value);
    if (Number.isFinite(factor)) _setZoomFactor(sheet, Math.min(4, Math.max(0.25, factor)));
    return sheet;
}

/** Internal zoom setter: stores any finite factor (wheel gesture range 0.1..4, TASK 90). */
export function _setZoomFactor(sheet: Worksheet, factor: number): void {
    if (Number(sheet.settings.zoomFactor) === factor) return;
    sheet.settings.zoomFactor = factor;
    // TASK 158 (battery `zoom_label`): the trial's status bar follows EVERY zoom change,
    // including the ones that come from the grid's own Ctrl+wheel gesture or the public API,
    // so the setter announces it (internal event — the trial's Designer does the same).
    sheet._emit(Events.ZoomChangedInternal, { sheet: sheet, sheetName: sheet.sheetName, zoomFactor: factor });
    sheet.invalidateLayout();
}
