import type { Style } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import type { ThemeJSON } from './table-theme-data.ts';
import { installTableThemeAccessors } from './table-theme-keys.ts';
import { loadTheme, resolveTableTheme, setThemeValue } from './table-theme-state.ts';

/**
 * Named collection of styles for table regions (header, footer, whole table,
 * alternating bands and edge columns). Role methods read with no argument
 * and set fluently with a style; strip sizes count rows or columns, not pixels.
 * @example
 * const theme = new GC.Spread.Sheets.Tables.TableTheme();
 * theme.name('SalesTheme');
 * theme.headerRowStyle(new GC.Spread.Sheets.Tables.TableStyle('navy', 'white'));
 */
export class TableTheme {
  styles = new Map<string, Style>();
  sizes = new Map<string, number>();
  themeName = '';
  raw: ThemeJSON = {};
  constructor();
  constructor(data: ThemeJSON);
  constructor(data?: ThemeJSON) {
    if (data) this.load(data);
  }
  load(data: ThemeJSON): void {
    loadTheme(this, data);
  }
  resolved = new Map<string, Style>();
  paletteStyles = new WeakMap<object, Map<string, Style>>();
  _style(key: string, palette?: Record<string, string>): Style | undefined {
    return resolveTableTheme(this, key, palette);
  }
  _size(key: string): number | undefined {
    return this.sizes.get(key);
  }
  getter(key: string): unknown {
    if (key === 'name') return this.themeName;
    return this.styles.get(key);
  }
  setter(key: string, value: unknown): this {
    return setThemeValue(this, key, value);
  }
  name(value?: string): string | this {
    return value === undefined ? this.themeName : this.setter('name', value);
  }
  /** Returns a detached copy of the raw theme record. */
  toJSON(): JsonRecord {
    // The JSON round trip of this raw theme retains its open record shape.
    return JSON.parse(JSON.stringify(this.raw)) as JsonRecord;
  }
  /** Replace existing role styles, strip sizes and name from a theme record. */
  fromJSON(data: object): void {
    this.load(data);
  }
}
installTableThemeAccessors(TableTheme);
