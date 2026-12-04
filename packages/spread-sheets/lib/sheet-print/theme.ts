import type { Worksheet } from '../worksheet.ts';
import { Theme, themeFromValue, type ThemeValue, themeFonts, themePalette } from '../themes.ts';
import { invalidatePrintLines } from '../print-doc.ts';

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
