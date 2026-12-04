import type { Worksheet } from '../worksheet.ts';
import { Theme, themeFromValue, type ThemeValue, themeFonts, themePalette } from '../themes.ts';
import { invalidatePrintLines } from '../print-doc.ts';

export function currentTheme(sheet: Worksheet, value?: string | Theme | Record<string, unknown>): Theme | Worksheet {
    // The settings bag stores the serialized theme as unknown; retain the existing permissive theme conversion.
    if (value === undefined) return themeFromValue(sheet.settings.theme as ThemeValue);
    sheet.settings.theme = value instanceof Theme ? value.toJSON() : value;
    invalidatePrintLines(sheet);
    sheet.invalidateLayout();
    return sheet;
}

export function _themeValue(sheet: Worksheet, ): ThemeValue {
    // The serialized setting is an unknown JSON slot; callers consume the theme payload without normalizing it here.
    return (sheet.settings.theme as ThemeValue) ?? 'Office';
}

export function _themeFonts(sheet: Worksheet, ): [string, string] {
    return themeFonts(sheet._themeValue());
}

export function _themePalette(sheet: Worksheet, ): Record<string, string> {
    return themePalette(sheet._themeValue());
}
