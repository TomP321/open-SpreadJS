import type { Workbook } from '../workbook.ts';
import type { TableTheme } from './table-style.ts';

/**
 * Base of the workbook's custom theme managers. The trial keeps the store and the
 * add/get/remove/all/update behaviour here and overrides only `remove` in the
 * concrete manager, and constructing the base directly fails inside its own
 * bookkeeping — that is reproduced with a direct-construction check.
 * The store is generic: table themes (`customTableThemes`), pivot themes
 * (`customPivotTableThemes`) and slicer/timeline styles share this base, as the
 * official contract declares them all extending `CustomThemeManagerBase`.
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
  add(theme: T): T | undefined {
    const name = String(theme?.name?.() ?? '');
    if (!name || this.themes.has(name.toLowerCase())) return undefined;
    this.themes.set(name.toLowerCase(), theme);
    return theme;
  }
  all(): T[] {
    return [...this.themes.values()];
  }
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
