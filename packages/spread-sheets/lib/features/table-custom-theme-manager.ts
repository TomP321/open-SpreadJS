import { type JsonRecord } from '../serialization.ts';
import { TableTheme } from './table-style.ts';
import { CustomThemeManagerBase } from './workbook-managers.ts';

/**
 * Raccolta di temi tabella personalizzati del workbook, disponibile tramite
 * `workbook.customTableThemes`. Il confronto dei nomi non distingue maiuscole e minuscole e
 * i temi vengono salvati con il workbook.
 * @example
 * const theme = workbook.customTableThemes.add('SalesTheme');
 * if (theme) theme.name('SalesTheme');
 */
export class CustomTableThemeManager extends CustomThemeManagerBase {
  /** Accetta un'istanza di tema o crea un tema vuoto dal nome (non una copia di un tema predefinito); nomi duplicati restituiscono undefined. */
  add(theme: string | TableTheme): TableTheme | undefined {
    if (typeof theme === 'string') {
      if (!theme || this.get(theme)) return undefined;
      const created = new TableTheme();
      created.name(theme);
      return super.add(created);
    }
    return super.add(theme);
  }
  remove(name: string): void {
    super.remove(name);
  }
  // TASK 101: `all`/`get`/`update` are declared on the concrete manager as well;
  // own members delegate to the shared base instead of relying on inheritance.
  override all(): TableTheme[] {
    return super.all();
  }
  override get(name: string): TableTheme | undefined {
    return super.get(name);
  }
  /** Sostituisce la voce precedente usando il nome del nuovo tema. */
  override update(oldThemeName: string, newTheme: TableTheme): void {
    super.update(oldThemeName, newTheme);
  }
  /** @internal The workbook `tableStyles` JSON, `undefined` while there are none. */
  _toJSON(): JsonRecord[] | undefined {
    const themes = this.all();
    return themes.length ? themes.map((theme) => theme.toJSON()) : undefined;
  }
  /** @internal Reads imported `tableStyles` records back into the store. */
  _fromJSON(records: unknown): void {
    const store = this._themes();
    store.clear();
    // The saved collection contains raw theme records; keep the original iterable contract.
    for (const settings of (records as JsonRecord[] | undefined) ?? []) {
      const name = String(settings.name ?? '');
      if (!name) continue;
      store.set(name.toLowerCase(), new TableTheme(settings));
    }
  }
}
