/**
 * Sheet presentation API of `Worksheet`: theme, print settings (printInfo,
 * print area, manual page breaks, print line) and the background image.
 * Bodies moved out of `worksheet.ts` unchanged (`this` renamed to the `sheet`
 * parameter; `return this` becomes `return sheet` and the class-side
 * delegator casts the chained result back to `this`).
 */
import { GC } from './generated/enums.js';
import { Events } from './events.js';
import { PrintInfo, PRINT_AREA_NAME, printAreaFormula } from './print.js';
import { invalidatePrintLines } from './print-doc.js';
import { Theme, themeFonts, themePalette, themeFromValue, type ThemeValue } from './themes.js';
import type { Worksheet } from './worksheet.js';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

/** Accepts a `PrintInfo` instance or (lenient, like the reference at runtime) a raw JSON object. */
export function printInfo(sheet: Worksheet, value?: PrintInfo | Record<string, unknown>): PrintInfo | Worksheet {
    if (sheet._printInfo === undefined) {
      sheet._printInfo = new PrintInfo(sheet);
      sheet._printInfo._onChange(() => {
        invalidatePrintLines(sheet);
        sheet.invalidateLayout();
      });
      if (sheet._printInfoJSON) {
        sheet._printInfo._fromJSON(sheet._printInfoJSON);
        sheet._printInfoJSON = undefined;
      }
    }
    if (value === undefined) return sheet._printInfo;
    const next = new PrintInfo(sheet);
    if (value instanceof PrintInfo) {
      value._copyTo(next);
      // A print area set on an unbound instance becomes sheet sheet's name.
      if (next._hasTouched('rowStart')) {
        sheet._setPrintAreaRange(
          Math.max(0, Math.min(next.rowStart() as number, next.rowEnd() as number)),
          Math.max(0, Math.min(next.columnStart() as number, next.columnEnd() as number)),
          Math.max(0, Math.max(next.rowStart() as number, next.rowEnd() as number)),
          Math.max(0, Math.max(next.columnStart() as number, next.columnEnd() as number)),
        );
      }
    } else next._fromJSON(value);
    next._onChange(() => {
      invalidatePrintLines(sheet);
      sheet.invalidateLayout();
    });
    sheet._printInfo = next;
    invalidatePrintLines(sheet);
    sheet.invalidateLayout();
    return sheet;
}

export function _setPrintAreaRange(sheet: Worksheet, row1: number, col1: number, row2: number, col2: number): void {
    sheet.addCustomName(
      PRINT_AREA_NAME,
      printAreaFormula(sheet.name(), row1, col1, row2, col2),
      0,
      0,
      undefined,
      false,
    );
    sheet.invalidateLayout();
}

export function _clearPrintAreaName(sheet: Worksheet, ): void {
    if (sheet.names.has(PRINT_AREA_NAME.toLowerCase())) {
      sheet.removeCustomName(PRINT_AREA_NAME);
      sheet.invalidateLayout();
    }
}

export function setRowPageBreak(sheet: Worksheet, row: number, value: boolean): void {
    sheet.setAxisMetadata('row', row, VIEW, 'pageBreak', !!value);
    invalidatePrintLines(sheet);
    sheet.invalidateLayout();
}

export function getRowPageBreak(sheet: Worksheet, row: number): boolean {
    return sheet.axisMetadata('row', VIEW).get(row)?.pageBreak === true;
}

export function setColumnPageBreak(sheet: Worksheet, col: number, value: boolean): void {
    sheet.setAxisMetadata('col', col, VIEW, 'pageBreak', !!value);
    invalidatePrintLines(sheet);
    sheet.invalidateLayout();
}

export function getColumnPageBreak(sheet: Worksheet, col: number): boolean {
    return sheet.axisMetadata('col', VIEW).get(col)?.pageBreak === true;
}

export function _pageBreakIndices(sheet: Worksheet, axis: 'row' | 'col'): number[] {
    const out: number[] = [];
    for (const [index, meta] of sheet.axisMetadata(axis, VIEW))
      if (meta.pageBreak === true) out.push(index);
    return out.sort((a, b) => a - b);
}

export function _manualPageBreaks(sheet: Worksheet, ): { rows: number[]; cols: number[] } {
    return { rows: sheet._pageBreakIndices('row'), cols: sheet._pageBreakIndices('col') };
}

export function isPrintLineVisible(sheet: Worksheet, value?: boolean): boolean {
    if (value === undefined) return sheet._printLineVisible || sheet.options.printLineVisible === true;
    sheet._printLineVisible = !!value;
    invalidatePrintLines(sheet);
    sheet.invalidateLayout();
    return true;
}

export function backgroundImage(sheet: Worksheet, src?: string | null, option?: { layout?: 'repeat' | 'none'; paintOrder?: 'normal' | 'over-content' }): string | null {
    if (src === undefined) return sheet._backgroundImage.src;
    if (src === null || src === '') sheet._backgroundImage = { src: null };
    else {
      const next: { src: string; layout?: 'repeat' | 'none'; paintOrder?: 'normal' | 'over-content' } = { src: String(src) };
      if (option?.layout) next.layout = option.layout === 'repeat' ? 'repeat' : 'none';
      if (option?.paintOrder) next.paintOrder = option.paintOrder === 'over-content' ? 'over-content' : 'normal';
      sheet._backgroundImage = next;
    }
    sheet.invalidateLayout();
    // TASK 110 (trial): the Designer's Background group refreshes whenever the background is set
    // or cleared — including through a plain API call — so the change announces itself like the
    // other sheet-level settings do (see `visible` above).
    sheet._emit(Events.SheetChanged, {
      sheetName: sheet.sheetName,
      sheetIndex: sheet.parent?.getSheetIndex(sheet.sheetName) ?? -1,
      propertyName: 'backgroundImage',
      cancel: false,
    });
    return sheet._backgroundImage.src;
}

export function _backgroundImageJSON(sheet: Worksheet, ): Record<string, unknown> | undefined {
    const bg = sheet._backgroundImage;
    if (!bg.src) return undefined;
    const result: Record<string, unknown> = {};
    if (bg.layout) result.layout = bg.layout;
    if (bg.paintOrder) result.paintOrder = bg.paintOrder;
    result.src = bg.src;
    return result;
}

export function getBackgroundImageInfo(sheet: Worksheet, ): { backgroundImage: string | null; option: Record<string, unknown> } {
    return {
      backgroundImage: sheet._backgroundImage.src,
      option: { ...(sheet._backgroundImage.layout ? { layout: sheet._backgroundImage.layout } : {}), ...(sheet._backgroundImage.paintOrder ? { paintOrder: sheet._backgroundImage.paintOrder } : {}) },
    };
}

export function currentTheme(sheet: Worksheet, value?: string | Theme | Record<string, unknown>): Theme | Worksheet {
    if (value === undefined) return themeFromValue(sheet.settings.theme as ThemeValue);
    sheet.settings.theme = value instanceof Theme ? value.toJSON() as ThemeValue : value as ThemeValue;
    invalidatePrintLines(sheet);
    sheet.invalidateLayout();
    return sheet;
}

export function _themeValue(sheet: Worksheet, ): ThemeValue {
    return (sheet.settings.theme as ThemeValue) ?? 'Office';
}

export function _themeFonts(sheet: Worksheet, ): [string, string] {
    return themeFonts(sheet._themeValue());
}

export function _themePalette(sheet: Worksheet, ): Record<string, string> {
    return themePalette(sheet._themeValue());
}

export function visible(sheet: Worksheet, value?: number | boolean): number | Worksheet {
    if (value === undefined) return Number(sheet.settings.visible);
    const old = sheet.settings.visible,
      next = value === true ? 1 : value === false ? 0 : value;
    const info = {
      sheetName: sheet.sheetName,
      sheetIndex: sheet.parent?.getSheetIndex(sheet.sheetName) ?? -1,
      propertyName: 'visible',
      oldValue: old,
      newValue: next,
      cancel: false,
    };
    sheet._emit(Events.SheetChanging, info);
    if (!info.cancel) {
      sheet.settings.visible = next;
      sheet.invalidateLayout();
      // TASK 157 (`.probe/t157/k2f-hide-rule.mjs`, measured on the 19.2.5 trial): hiding the
      // ACTIVE sheet moves the activation — the first VISIBLE sheet after the hidden index,
      // else the last visible one before it; when no sheet stays visible the trial leaves the
      // workbook with `getActiveSheetIndex() === -1` and `getActiveSheet()` without a result.
      const wb = sheet.parent as unknown as {
        getActiveSheetIndex?: () => number;
        getSheet?: (i: number) => Worksheet | undefined;
        getSheetCount?: () => number;
        getSheetIndex?: (name: string) => number;
        _setActiveSheetIndex?: (index: number, silent: boolean) => void;
        active?: number;
      };
      if (!next && wb && typeof wb.getActiveSheetIndex === 'function' && typeof wb.getSheetCount === 'function') {
        const index = wb.getSheetCount() > 0 ? wb.getSheetIndex?.(sheet.sheetName) ?? -1 : -1;
        if (index >= 0 && wb.getActiveSheetIndex() === index) {
          const count = wb.getSheetCount();
          let target = -1;
          for (let i = index + 1; i < count; i++) if (wb.getSheet?.(i)?.settings.visible) { target = i; break; }
          if (target < 0) for (let i = index - 1; i >= 0; i--) if (wb.getSheet?.(i)?.settings.visible) { target = i; break; }
          if (target >= 0) wb._setActiveSheetIndex?.(target, false);
          else wb.active = -1;
        }
      }
      sheet._emit(Events.SheetChanged, info);
    }
    return sheet;
}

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

export function tabColor(sheet: Worksheet, value?: string): string | undefined | Worksheet {
    if (value === undefined) return sheet.options.sheetTabColor;
    sheet.options.sheetTabColor = value;
    sheet.batch.invalidate();
    return sheet;
}

export function showRowOutline(sheet: Worksheet, value?: boolean): boolean | Worksheet {
    if (value === undefined) return Boolean(sheet.settings.showRowOutline);
    sheet.settings.showRowOutline = value;
    return sheet;
}

export function showColumnOutline(sheet: Worksheet, value?: boolean): boolean | Worksheet {
    if (value === undefined) return Boolean(sheet.settings.showColumnOutline);
    sheet.settings.showColumnOutline = value;
    return sheet;
}
