import { ColorScheme } from './theme-color-scheme.ts';
import { ThemeFont } from './theme-font.ts';
import type { ThemeValue } from './theme-types.ts';
import { themeMethods } from './theme-class-methods.ts';
import { installThemeMethods } from './theme-install-methods.ts';

/**
 * Un tema del foglio di calcolo combina una palette identificata per nome con i font dei titoli e del corpo.
 * Le voci predefinite della galleria sono oggetti condivisi: crea un tema separato per le tue personalizzazioni.
 * @example
 * const theme = new GC.Spread.Sheets.Theme('Custom');
 * theme.bodyFont('Arial');
 */
export class Theme {
  private _name: string;
  private _colors: ColorScheme;
  private _font: ThemeFont;
  /** Built-in themes serialise as their name; custom ones as a full record. */
  private _builtIn = false;
  constructor(
    name: string,
    colorScheme?: ColorScheme,
    headingFont?: string,
    bodyFont?: string,
  ) {
    this._name = String(name ?? '');
    this._colors = colorScheme ?? new ColorScheme(name);
    this._font = new ThemeFont(
      '',
      String(headingFont ?? ''),
      String(bodyFont ?? ''),
    );
  }
  /** @internal Mark as one of the built-in themes (serialises by name). */
  _asBuiltIn(): this {
    this._builtIn = true;
    return this;
  }
  /** @internal Typed readers used by the renderer and the designer. */
  _colorsValue(): ColorScheme {
    return this._colors;
  }
  /** @internal */ _fontValue(): ThemeFont {
    return this._font;
  }
  /** @internal */ _headingFont(): string {
    return this._font._getHeading();
  }
  /** @internal */ _bodyFont(): string {
    return this._font._getBody();
  }
  name(value?: string): string | this {
    if (value === undefined) return this._name;
    this._name = String(value);
    return this;
  }
  /** Restituisce la palette effettivamente usata dal tema, non una copia, oppure la sostituisce se passi una palette. */
  colors(): ColorScheme;
  colors(value: ColorScheme): this;
  colors(value?: ColorScheme): ColorScheme | this {
    if (value === undefined) return this._colors;
    this._colors = value;
    return this;
  }
  /** Restituisce lo schema di font effettivamente usato dal tema, non una copia, oppure lo sostituisce se passi uno schema. */
  font(value?: ThemeFont): ThemeFont | this {
    if (value === undefined) return this._font;
    this._font = value;
    return this;
  }
  headingFont(value?: string): string | this {
    if (value === undefined) return this._font._getHeading();
    this._font.headingFont(String(value));
    return this;
  }
  /** Alias di `headingFont` nell’API pubblica. */
  headerFont(value?: string): string | this {
    if (value === undefined) return this._font._getHeading();
    this._font.headingFont(String(value));
    return this;
  }
  bodyFont(value?: string): string | this {
    if (value === undefined) return this._font._getBody();
    this._font.bodyFont(String(value));
    return this;
  }
  /** Risolve un riferimento a un colore del tema tramite la palette. */
  getColor(name: string): string {
    return this._colors.getColor(name);
  }
  /** `'Heading'` e `'Body'` restituiscono il rispettivo font del tema; qualsiasi altro nome viene restituito invariato. */
  getFont(name?: string): string {
    if (name === undefined) return this._font._nameValue();
    const key = String(name).toLowerCase();
    if (key === 'heading') return this._font._getHeading();
    if (key === 'body') return this._font._getBody();
    return String(name);
  }
  /** Crea un tema a partire da un valore di tema serializzato. */
  static fromJSON(value: ThemeValue | undefined | null): Theme {
    return new Theme('').fromJSON(value);
  }
}

installThemeMethods(Theme.prototype, themeMethods);
