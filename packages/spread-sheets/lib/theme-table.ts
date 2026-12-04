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
 * Shared built-in themes keyed by gallery name. Most entries serialize to their
 * name; Default serializes its full palette and font record. Create a separate theme for custom settings.
 */
export const Themes: Record<string, Theme> = staticThemeTable();
