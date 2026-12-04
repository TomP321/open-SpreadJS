import { type JsonRecord } from '../serialization.ts';
import { type ThemeJSON } from './table-theme-data.ts';
import { TableTheme } from './table-style.ts';
import { CustomThemeManagerBase } from './workbook-managers.ts';

/**
 * `GC.Spread.Sheets.Tables.CustomTableThemeManager` (`wb.customTableThemes`), the
 * concrete manager behind `CustomThemeManagerBase`. Trial behaviour: `add(name)`
 * stores a new *empty* theme carrying exactly that name (a built-in theme is never
 * copied, so `add('light1')` serialises as `{ name: 'light1' }`); adding a name
 * that already exists answers `undefined` and leaves the stored theme untouched;
 * `get` is case-insensitive; `update(old, newTheme)` drops the old name and keeps
 * the theme under its own name; `remove` of an unknown name does nothing. The
 * themes serialise as the workbook key `tableStyles`.
 */
export class CustomTableThemeManager extends CustomThemeManagerBase {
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
    for (const raw of (records as JsonRecord[] | undefined) ?? []) {
      const settings = raw as JsonRecord;
      const name = String(settings.name ?? '');
      if (!name) continue;
      store.set(name.toLowerCase(), new TableTheme(settings as ThemeJSON));
    }
  }
}
