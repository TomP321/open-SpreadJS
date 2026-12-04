import type { Workbook } from '../workbook.ts';
import type { TableTheme } from './table-style.ts';

/**
 * Base registry for named custom themes. Obtain a concrete manager from a
 * workbook rather than constructing this class (direct construction throws).
 * Theme names are matched case-insensitively.
 * @example
 * const manager = workbook.customTableThemes;
 * manager.add('MyTableTheme');
 * manager.get('MyTableTheme');
 */
export class CustomThemeManagerBase<T extends { name(value?: string): unknown } = TableTheme> {
  private readonly themes = new Map<string, T>();
  constructor(_workbook?: Workbook) {
    if (new.target === CustomThemeManagerBase)
      throw new TypeError("Cannot read properties of undefined (reading 'create')");
  }
  /** @internal The store, keyed by lower-cased theme name. */
  _themes(): Map<string, T> {
    return this.themes;
  }
  /** Stores a named theme; returns undefined for an empty or already registered name. */
  add(theme: T): T | undefined {
    const name = String(theme?.name?.() ?? '');
    if (!name || this.themes.has(name.toLowerCase())) return undefined;
    this.themes.set(name.toLowerCase(), theme);
    return theme;
  }
  /** Returns a new array containing the stored theme objects. */
  all(): T[] {
    return [...this.themes.values()];
  }
  /** Returns the stored theme, or undefined if absent. */
  get(name: string): T | undefined {
    return this.themes.get(String(name).toLowerCase());
  }
  remove(name: string): void {
    this.themes.delete(String(name).toLowerCase());
  }
  /** Replaces a stored theme; the new theme is kept under its own name. */
  update(oldThemeName: string, newTheme: T): void {
    this.themes.delete(String(oldThemeName).toLowerCase());
    const name = String(newTheme?.name?.() ?? '');
    if (name) this.themes.set(name.toLowerCase(), newTheme);
  }
}
