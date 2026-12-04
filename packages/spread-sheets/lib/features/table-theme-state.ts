import { Style } from '../primitives.ts';
import { styleToJSON } from '../serialization.ts';
import type { ThemeJSON } from './table-theme-data.ts';
import type { TableTheme } from './table-theme.ts';
import { TableStyle } from './table-style-record.ts';
import { styleFromTheme, styleFromProps } from './table-style-values.ts';
import { THEME_KEYS, THEME_SIZES } from './table-theme-keys.ts';
import { resolveThemeStyle } from './table-style-palette.ts';

export function loadTheme(theme: TableTheme, data: ThemeJSON): void {
    theme.styles.clear();
    theme.resolved.clear();
    theme.sizes.clear();
    // The JSON round trip starts from ThemeJSON and preserves its enumerable extension fields.
    theme.raw = JSON.parse(JSON.stringify(data)) as ThemeJSON;
    theme.themeName = data.name ?? '';
    for (const key of THEME_KEYS) {
      const style = styleFromTheme(data[key]);
      if (style) theme.styles.set(key, style);
    }
    for (const key of THEME_SIZES) if (data[key] !== undefined) theme.sizes.set(key, Number(data[key]));
}

export function resolveTableTheme(theme: TableTheme, key: string, palette?: Record<string, string>): Style | undefined {
    let cache = theme.resolved;
    if (palette) {
      let stored = theme.paletteStyles.get(palette);
      if (!stored) theme.paletteStyles.set(palette, stored = new Map());
      cache = stored;
    }
    let style = cache.get(key);
    if (!style) {
      const resolved = resolveThemeStyle(theme.styles.get(key), palette);
      if (!resolved) return undefined;
      cache.set(key, (style = resolved));
    }
    return style;
}

export function setThemeValue<T extends TableTheme>(theme: T, key: string, value: unknown): T {
    if (key === 'name') {
      theme.themeName = String(value ?? '');
      theme.raw.name = theme.themeName;
    } else if (value === undefined) {
      theme.styles.delete(key);
      // The public setter accepts arbitrary raw keys beyond ThemeJSON.
      delete (theme.raw as Record<string, unknown>)[key];
    } else {
      // A `Tables.TableStyle` carries its font slots on the prototype, so the record
      // has to come from its own `toJSON` (the trial keeps them: probe `f65-tablestyle-
      // theme-json` — `theme.headerRowStyle(new TableStyle(...))` serialises
      // `fontStyle`/`fontWeight`/`fontSize`/`fontFamily`/`font` beside the borders).
      if (value instanceof TableStyle) {
        const record = value.toJSON();
        theme.styles.set(key, styleFromProps(record));
        theme.resolved.clear();
        theme.paletteStyles = new WeakMap();
        // Preserve the full serialized style under the caller-supplied key.
        (theme.raw as Record<string, unknown>)[key] = record;
        return theme;
      }
      const style = value instanceof Style ? value : styleFromProps(value);
      theme.styles.set(key, style);
      theme.resolved.clear();
      theme.paletteStyles = new WeakMap();
      // Dynamic style keys may be outside the known ThemeJSON slots.
      (theme.raw as Record<string, unknown>)[key] = styleToJSON(style);
    }
    return theme;
}
