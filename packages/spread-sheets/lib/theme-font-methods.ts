import { ThemeFont } from './theme-font.ts';
import type { ScriptTypeface } from './theme-types.ts';

interface ThemeFontState {
  _name: string;
  _heading: string;
  _body: string;
  _headingEastAsian: string;
  _bodyEastAsian: string;
  _headingScripts: ScriptTypeface[];
  _bodyScripts: ScriptTypeface[];
  _carriesTables: boolean;
  toJSON(): Record<string, unknown>;
}

declare module './theme-font.ts' {
  interface ThemeFont {
    toJSON(): Record<string, unknown>;
    fromJSON(json: Record<string, unknown> | undefined): this;
    clone(): ThemeFont;
  }
}

export const themeFontMethods = {
  toJSON(this: ThemeFontState): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    if (this._name) result.name = this._name;
    result.headingFont = this._heading;
    result.bodyFont = this._body;
    if (this._carriesTables) {
      // The reference serialises built-in font schemes (and their clones) with
      // both East-Asian fallback keys — null when unset — and both tables.
      result.bodyEastAsianFont = this._bodyEastAsian || null;
      result.headingEastAsianFont = this._headingEastAsian || null;
      result.headingFontScriptTypefaces = this._headingScripts.map((entry) => ({
        ...entry,
      }));
      result.bodyFontScriptTypefaces = this._bodyScripts.map((entry) => ({
        ...entry,
      }));
    } else {
      if (this._headingEastAsian)
        result.headingEastAsianFont = this._headingEastAsian;
      if (this._bodyEastAsian) result.bodyEastAsianFont = this._bodyEastAsian;
      if (this._headingScripts.length)
        result.headingFontScriptTypefaces = this._headingScripts.map(
          (entry) => ({ ...entry }),
        );
      if (this._bodyScripts.length)
        result.bodyFontScriptTypefaces = this._bodyScripts.map((entry) => ({
          ...entry,
        }));
    }
    return result;
  },
  fromJSON<T extends ThemeFontState>(
    this: T,
    json: Record<string, unknown> | undefined,
  ): T {
    if (!json) return this;
    if (json.name !== undefined) this._name = String(json.name);
    if (json.headingFont !== undefined)
      this._heading = String(json.headingFont);
    if (json.bodyFont !== undefined) this._body = String(json.bodyFont);
    if (json.headingEastAsianFont !== undefined)
      this._headingEastAsian =
        json.headingEastAsianFont === null
          ? ''
          : String(json.headingEastAsianFont);
    if (json.bodyEastAsianFont !== undefined)
      this._bodyEastAsian =
        json.bodyEastAsianFont === null ? '' : String(json.bodyEastAsianFont);
    if (Array.isArray(json.headingFontScriptTypefaces))
      this._headingScripts = (
        json.headingFontScriptTypefaces as ScriptTypeface[]
      ).map((entry) => ({ ...entry }));
    if (Array.isArray(json.bodyFontScriptTypefaces))
      this._bodyScripts = (
        json.bodyFontScriptTypefaces as ScriptTypeface[]
      ).map((entry) => ({ ...entry }));
    if (
      Array.isArray(json.headingFontScriptTypefaces) ||
      Array.isArray(json.bodyFontScriptTypefaces) ||
      json.headingEastAsianFont === null ||
      json.bodyEastAsianFont === null
    )
      this._carriesTables = true;
    return this;
  },
  clone(this: ThemeFontState): ThemeFont {
    return new ThemeFont(
      this._name,
      this._heading,
      this._body,
      this._headingEastAsian,
      this._bodyEastAsian,
    ).fromJSON(this.toJSON());
  },
};
