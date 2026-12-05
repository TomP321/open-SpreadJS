import type { Workbook } from '../workbook.ts';
import type { TableTheme } from './table-style.ts';

/**
 * Registro di base dei temi personalizzati identificati per nome. Usa un manager concreto
 * del workbook invece di istanziare questa classe direttamente. I nomi dei temi non distinguono maiuscole e minuscole.
 * @throws se si istanzia direttamente la classe.
 * @example
 * const manager = workbook.customTableThemes;
 * manager.add('MyTableTheme');
 * manager.get('MyTableTheme');
 */
export class CustomThemeManagerBase<
  T extends { name(value?: string): unknown } = TableTheme,
> {
  private readonly themes = new Map<string, T>();
  constructor(_workbook?: Workbook) {
    if (new.target === CustomThemeManagerBase)
      throw new TypeError(
        "Cannot read properties of undefined (reading 'create')",
      );
  }
  /** @internal The store, keyed by lower-cased theme name. */
  _themes(): Map<string, T> {
    return this.themes;
  }
  /** Memorizza un tema identificato per nome; restituisce undefined se il nome è vuoto o già registrato. */
  add(theme: T): T | undefined {
    const name = String(theme?.name?.() ?? '');
    if (!name || this.themes.has(name.toLowerCase())) return undefined;
    this.themes.set(name.toLowerCase(), theme);
    return theme;
  }
  /** Restituisce un nuovo array contenente gli oggetti dei temi memorizzati. */
  all(): T[] {
    return [...this.themes.values()];
  }
  /** Restituisce il tema memorizzato, oppure undefined se assente. */
  get(name: string): T | undefined {
    return this.themes.get(String(name).toLowerCase());
  }
  remove(name: string): void {
    this.themes.delete(String(name).toLowerCase());
  }
  /** Sostituisce un tema memorizzato; il nuovo tema viene registrato con il proprio nome. */
  update(oldThemeName: string, newTheme: T): void {
    this.themes.delete(String(oldThemeName).toLowerCase());
    const name = String(newTheme?.name?.() ?? '');
    if (name) this.themes.set(name.toLowerCase(), newTheme);
  }
}
