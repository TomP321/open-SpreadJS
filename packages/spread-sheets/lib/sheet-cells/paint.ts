import type { Worksheet } from '../worksheet.ts';

export function suspendPaint(sheet: Worksheet): void {
    sheet.batch.paint++;
}

export function resumePaint(sheet: Worksheet): void {
    sheet.batch.paint = Math.max(0, sheet.batch.paint - 1);
    if (!sheet.batch.paint && !sheet.parent?.isPaintSuspended()) { sheet.batch.flush(); sheet.parent?._renderer()?.schedule(); }
}

export function isPaintSuspended(sheet: Worksheet): boolean {
    return sheet.batch.paint > 0 || !!sheet.parent?.isPaintSuspended();
}

export function _flushPaint(sheet: Worksheet, ): void {
    sheet.batch.flush();
}

export function _onInvalidate(sheet: Worksheet, callback: (layout: boolean) => void): void {
    sheet.batch.onInvalidate = callback;
}

export function invalidateLayout(sheet: Worksheet, ): void {
    sheet.batch.invalidate(true);
}

export function repaint(sheet: Worksheet, _clipRect?: unknown): void {
    sheet.batch.invalidate();
}
