import type { Theme } from './theme-class.ts';

/**
 * Builder for the three built-in theme tables. In the trial they are
 * `typeof 'function'` and `new ThemeColors()` answers a property-free object,
 * while their gallery entries are their own enumerable properties. A bound
 * constructor reproduces exactly that: constructible, without a `prototype`
 * own property, and after deleting the configurable `name`/`length` exports
 * the own property names are the gallery names only.
 */
export function staticThemeTable<T>(): Record<string, T> {
  function ThemeTable() {}
  const table = ThemeTable.bind(ThemeTable) as unknown as Record<string, T>;
  delete (table as Record<string, unknown>)['name'];
  delete (table as Record<string, unknown>)['length'];
  return table;
}

/**
 * Temi predefiniti e condivisi, indicizzati per nome nella galleria. La maggior parte viene serializzata con il proprio
 * nome; Default serializza l’intera palette e i font. Crea un tema separato per le tue personalizzazioni.
 */
export const Themes: Record<string, Theme> = staticThemeTable();
