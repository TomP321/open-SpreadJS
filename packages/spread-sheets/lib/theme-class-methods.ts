import { Theme } from './theme-class.ts';
import { ColorScheme } from './theme-color-scheme.ts';
import { ThemeFont } from './theme-font.ts';
import { Themes } from './theme-table.ts';
import type { ThemeValue } from './theme-types.ts';

interface ThemeState {
  _name: string;
  _colors: ColorScheme;
  _font: ThemeFont;
  _builtIn: boolean;
}

declare module './theme-class.ts' {
  interface Theme {
    toJSON(): string | Record<string, unknown>;
    fromJSON(value: ThemeValue | undefined | null): this;
    clone(): Theme;
    _nameValue(): string;
  }
}

export const themeMethods = {
  /** Built-in themes serialise to their name, custom themes to a record. */
  toJSON(this: ThemeState): string | Record<string, unknown> {
    if (this._builtIn) return this._name;
    return {
      name: this._name,
      themeColor: this._colors.toJSON(),
      headingFont: this._font._getHeading(),
      bodyFont: this._font._getBody(),
      font: this._font.toJSON(),
    };
  },
  /** Reads a serialised theme (a built-in name or a custom record). */
  fromJSON<T extends ThemeState>(
    this: T,
    value: ThemeValue | undefined | null,
  ): T {
    if (!value) return this;
    if (typeof value === 'string') {
      const builtin = Themes[value];
      if (builtin) {
        this._name = builtin._nameValue();
        this._colors = builtin._colorsValue();
        this._font = builtin._fontValue();
      } else this._name = value;
      return this;
    }
    if (value.name !== undefined) this._name = String(value.name);
    if (value.themeColor && typeof value.themeColor === 'object')
      this._colors = ColorScheme.fromJSON(
        value.themeColor as Record<string, unknown>,
      );
    const font =
      value.font && typeof value.font === 'object'
        ? (value.font as Record<string, unknown>)
        : undefined;
    if (font) this._font = ThemeFont.fromJSON(font);
    else if (value.headingFont !== undefined || value.bodyFont !== undefined) {
      this._font = new ThemeFont(
        '',
        String(value.headingFont ?? ''),
        String(value.bodyFont ?? ''),
      );
    }
    return this;
  },
  clone(this: ThemeState): Theme {
    const copy = new Theme(
      this._name,
      this._colors.clone(),
      this._font._getHeading(),
      this._font._getBody(),
    );
    copy.font(this._font.clone());
    return copy;
  },
  /** @internal */ _nameValue(this: ThemeState): string {
    return this._name;
  },
};
