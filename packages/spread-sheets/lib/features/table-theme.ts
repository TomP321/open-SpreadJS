import type { Style } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import type { ThemeJSON } from './table-theme-data.ts';
import { installTableThemeAccessors } from './table-theme-keys.ts';
import {
  loadTheme,
  resolveTableTheme,
  setThemeValue,
} from './table-theme-state.ts';

/**
 * Raccolta nominata di stili per le aree di una tabella (intestazione, piè di tabella, intera tabella,
 * fasce alternate e colonne ai bordi). I metodi dei ruoli leggono senza argomenti
 * e impostano lo stile in modo concatenabile; le dimensioni delle fasce contano righe o colonne, non pixel.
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
  /** Restituisce una copia indipendente del record grezzo del tema. */
  toJSON(): JsonRecord {
    // The JSON round trip of this raw theme retains its open record shape.
    return JSON.parse(JSON.stringify(this.raw)) as JsonRecord;
  }
  /** Sostituisce gli stili dei ruoli, le dimensioni delle fasce e il nome da un record del tema. */
  fromJSON(data: object): void {
    this.load(data);
  }
}
installTableThemeAccessors(TableTheme);
