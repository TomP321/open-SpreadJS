import { ColorScheme } from './theme-color-scheme.ts';
import type { ColorSchemeKey, ColorRGBA } from './theme-types.ts';
import { COLOR_KEYS } from './theme-color-keys.ts';
import { parseHex, toColor } from './theme-color-conversion.ts';

interface ColorSchemeState {
  _name: string;
  _colors: Record<ColorSchemeKey, ColorRGBA>;
  _accessor(key: ColorSchemeKey, value?: string | ColorRGBA): ColorRGBA | this;
  _color(key: ColorSchemeKey): ColorRGBA;
  toJSON(): Record<string, unknown>;
}

declare module './theme-color-scheme.ts' {
  interface ColorScheme {
    background1(value?: string | ColorRGBA): ColorRGBA | this;
    background2(value?: string | ColorRGBA): ColorRGBA | this;
    textColor1(value?: string | ColorRGBA): ColorRGBA | this;
    textColor2(value?: string | ColorRGBA): ColorRGBA | this;
    accent1(value?: string | ColorRGBA): ColorRGBA | this;
    accent2(value?: string | ColorRGBA): ColorRGBA | this;
    accent3(value?: string | ColorRGBA): ColorRGBA | this;
    accent4(value?: string | ColorRGBA): ColorRGBA | this;
    accent5(value?: string | ColorRGBA): ColorRGBA | this;
    accent6(value?: string | ColorRGBA): ColorRGBA | this;
    hyperlink(value?: string | ColorRGBA): ColorRGBA | this;
    followedHyperlink(value?: string | ColorRGBA): ColorRGBA | this;
    toJSON(): Record<string, unknown>;
    fromJSON(json: Record<string, unknown> | undefined): this;
    clone(): ColorScheme;
  }
}

export const schemeMethods = {
  background1<T extends ColorSchemeState>(
    this: T,
    value?: string | ColorRGBA,
  ): ColorRGBA | T {
    return this._accessor('background1', value);
  },
  background2<T extends ColorSchemeState>(
    this: T,
    value?: string | ColorRGBA,
  ): ColorRGBA | T {
    return this._accessor('background2', value);
  },
  textColor1<T extends ColorSchemeState>(
    this: T,
    value?: string | ColorRGBA,
  ): ColorRGBA | T {
    return this._accessor('text1', value);
  },
  textColor2<T extends ColorSchemeState>(
    this: T,
    value?: string | ColorRGBA,
  ): ColorRGBA | T {
    return this._accessor('text2', value);
  },
  accent1<T extends ColorSchemeState>(
    this: T,
    value?: string | ColorRGBA,
  ): ColorRGBA | T {
    return this._accessor('accent1', value);
  },
  accent2<T extends ColorSchemeState>(
    this: T,
    value?: string | ColorRGBA,
  ): ColorRGBA | T {
    return this._accessor('accent2', value);
  },
  accent3<T extends ColorSchemeState>(
    this: T,
    value?: string | ColorRGBA,
  ): ColorRGBA | T {
    return this._accessor('accent3', value);
  },
  accent4<T extends ColorSchemeState>(
    this: T,
    value?: string | ColorRGBA,
  ): ColorRGBA | T {
    return this._accessor('accent4', value);
  },
  accent5<T extends ColorSchemeState>(
    this: T,
    value?: string | ColorRGBA,
  ): ColorRGBA | T {
    return this._accessor('accent5', value);
  },
  accent6<T extends ColorSchemeState>(
    this: T,
    value?: string | ColorRGBA,
  ): ColorRGBA | T {
    return this._accessor('accent6', value);
  },
  hyperlink<T extends ColorSchemeState>(
    this: T,
    value?: string | ColorRGBA,
  ): ColorRGBA | T {
    return this._accessor('hyperlink', value);
  },
  followedHyperlink<T extends ColorSchemeState>(
    this: T,
    value?: string | ColorRGBA,
  ): ColorRGBA | T {
    return this._accessor('followedHyperlink', value);
  },
  /** The trial serialises the scheme name followed by the twelve colours. */
  toJSON(this: ColorSchemeState): Record<string, unknown> {
    const result: Record<string, unknown> = { name: this._name };
    for (const key of COLOR_KEYS) result[key] = this._color(key);
    return result;
  },
  /** Reads a serialised scheme (`{a,r,g,b}` records or hex strings). */
  fromJSON<T extends ColorSchemeState>(
    this: T,
    json: Record<string, unknown> | undefined,
  ): T {
    if (!json) return this;
    if (json.name !== undefined) this._name = String(json.name);
    for (const key of COLOR_KEYS) {
      const value = json[key];
      if (typeof value === 'string') this._colors[key] = parseHex(value);
      else if (value && typeof value === 'object')
        this._colors[key] = toColor(value as ColorRGBA);
    }
    return this;
  },
  clone(this: ColorSchemeState): ColorScheme {
    return new ColorScheme(this._name).fromJSON(this.toJSON());
  },
};
