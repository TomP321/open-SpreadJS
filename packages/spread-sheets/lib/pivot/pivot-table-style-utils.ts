import { PivotTableStyle, PivotTableTheme } from './theme.ts';
import { asRecord } from '../object-access.ts';
import type { PivotSheet } from './pivot-table-sheet.ts';
import { builtInPivotTheme, builtInPivotThemeKey } from './theme-statics.ts';
import { themeFromValue } from '../themes.ts';
/** Every writable style member, in merge order (font parts before shorthand). */
// Preserve the exact readonly property-name tuple for indexed merging.
export const PIVOT_STYLE_KEYS = [
  'backColor',
  'foreColor',
  'borderLeft',
  'borderTop',
  'borderRight',
  'borderBottom',
  'borderHorizontal',
  'borderVertical',
  'textDecoration',
  'fontStyle',
  'fontWeight',
  'fontSize',
  'fontFamily',
  'font',
] as const;

/** Shallow style merge: entries from `top` win over `base`. */
export function mergePivotStyle(
  base: PivotTableStyle | undefined,
  top: PivotTableStyle | undefined,
): PivotTableStyle | undefined {
  if (!base) return top;
  if (!top) return base;
  const out = new PivotTableStyle();
  for (const source of [base, top])
    for (const key of PIVOT_STYLE_KEYS) {
      const value = asRecord(source)[key];
      if (value !== undefined) asRecord(out)[key] = value;
    }
  return out;
}

export function resolveTheme(
  style: string | PivotTableTheme | undefined,
  sheet: PivotSheet | undefined,
): PivotTableTheme | undefined {
  if (!style) return undefined;
  if (style instanceof PivotTableTheme) return style;
  const name = String(style).toLowerCase().replace(/\s+/g, '');
  const builtIn = builtInPivotTheme(name);
  if (builtIn) return builtIn;
  const custom = sheet?.parent?.customPivotTableThemes;
  return custom?.get(name) ?? custom?.get(String(style));
}

export function themeKeyOf(theme: PivotTableTheme): string {
  return (
    builtInPivotThemeKey(theme) ?? String(theme.name() ?? '').toLowerCase()
  );
}

export function getBuiltInTheme(key: string): PivotTableTheme | undefined {
  return builtInPivotTheme(key);
}

export function paletteOf(
  sheet: PivotSheet,
): { getColor(name: string): string } | undefined {
  const host = asRecord(sheet);
  if (typeof host._themeValue !== 'function') return undefined;
  try {
    // The optional host theme accessor returns the worksheet theme payload at runtime.
    return themeFromValue(
      host._themeValue() as Parameters<typeof themeFromValue>[0],
    )._colorsValue();
  } catch {
    return undefined;
  }
}
