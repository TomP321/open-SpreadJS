import type { ScriptTypeface } from './theme-types.ts';
import { FONT_SCRIPTS } from './theme-font-scripts.ts';
import { themeFontMethods } from './theme-font-methods.ts';
import { installThemeMethods } from './theme-install-methods.ts';

/**
 * Font scheme for theme-based heading and body text, with optional East Asian
 * fonts and per-script fallbacks. Built-in schemes start with script tables;
 * custom schemes start with empty tables unless constructed by a built-in name.
 */
export class ThemeFont {
  private _name: string;
  private _heading: string;
  private _body: string;
  private _headingEastAsian: string;
  private _bodyEastAsian: string;
  private _headingScripts: ScriptTypeface[];
  private _bodyScripts: ScriptTypeface[];
  /** True for built-in schemes and anything deserialised from their records. */
  private _carriesTables = false;
  /** True for the built-in gallery entries (`ThemeFonts.Office` and friends). */
  private _gallery = false;
  constructor(name: string, headingFont: string, bodyFont: string, headingEastAsianFont?: string, bodyEastAsianFont?: string) {
    this._name = String(name ?? '');
    this._heading = String(headingFont ?? '');
    this._body = String(bodyFont ?? '');
    this._headingEastAsian = String(headingEastAsianFont ?? '');
    this._bodyEastAsian = String(bodyEastAsianFont ?? '');
    const builtin = FONT_SCRIPTS[this._name];
    if (builtin) {
      this._headingScripts = builtin.heading.map((entry) => ({ ...entry }));
      this._bodyScripts = builtin.body.map((entry) => ({ ...entry }));
      this._carriesTables = true;
    } else {
      this._headingScripts = [];
      this._bodyScripts = [];
    }
  }
  /** @internal Typed readers for the renderer and the designer. */
  _nameValue(): string { return this._name; }
  /** @internal */ _getHeading(): string { return this._heading; }
  /** @internal */ _getBody(): string { return this._body; }
  name(value?: string): string | this {
    if (value === undefined) return this._name;
    this._name = String(value);
    return this;
  }
  headingFont(value?: string): string | this {
    if (value === undefined) return this._heading;
    this._heading = String(value);
    return this;
  }
  bodyFont(value?: string): string | this {
    if (value === undefined) return this._body;
    this._body = String(value);
    return this;
  }
  /** Reads the heading East Asian font (undefined when unset), or sets it fluently. */
  headingEastAsianFont(value?: string): string | this | undefined {
    if (value === undefined) return this._headingEastAsian || undefined; // trial: unset answers `undefined`
    this._headingEastAsian = String(value);
    return this;
  }
  /** Reads the body East Asian font (undefined when unset), or sets it fluently. */
  bodyEastAsianFont(value?: string): string | this | undefined {
    if (value === undefined) return this._bodyEastAsian || undefined;
    this._bodyEastAsian = String(value);
    return this;
  }
  /** Gets/sets the heading fallback of one script (`'Jpan'`, `'Arab'`, …); a script
   *  without a fallback answers `undefined`, matching the trial (TASK 105). */
  headingFontScriptTypeface(script: string, typeface?: string): string | this | undefined {
    const found = this._headingScripts.find((entry) => entry.script === script);
    if (typeface === undefined) return found ? found.typeface : undefined;
    if (found) found.typeface = String(typeface);
    else this._headingScripts.push({ script: String(script), typeface: String(typeface) });
    return this;
  }
  /** Reads or sets the body typeface for a script code; undefined if that script is absent. */
  bodyFontScriptTypeface(script: string, typeface?: string): string | this | undefined {
    const found = this._bodyScripts.find((entry) => entry.script === script);
    if (typeface === undefined) return found ? found.typeface : undefined;
    if (found) found.typeface = String(typeface);
    else this._bodyScripts.push({ script: String(script), typeface: String(typeface) });
    return this;
  }
  /** Builds a font pair from a serialised record. */
  static fromJSON(json: Record<string, unknown> | undefined): ThemeFont {
    return new ThemeFont(String(json?.name ?? ''), String(json?.headingFont ?? ''), String(json?.bodyFont ?? '')).fromJSON(json);
  }
}

installThemeMethods(ThemeFont.prototype, themeFontMethods);
