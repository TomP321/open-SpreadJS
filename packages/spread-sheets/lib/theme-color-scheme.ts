import type { ColorSchemeKey, ColorRGBA } from './theme-types.ts';
import { COLOR_KEYS } from './theme-color-keys.ts';
import { parseHex, toColor, rgbToHex } from './theme-color-conversion.ts';
import { hslTint } from './theme-hsl-tint.ts';
import { schemeMethods } from './theme-scheme-methods.ts';
import { installThemeMethods } from './theme-install-methods.ts';

/**
 * Palette di dodici colori del tema. I colori non specificati sono trasparenti.
 * I metodi di accesso restituiscono oggetti con i canali del colore (alpha e RGB da 0 a 255) o
 * accettano un oggetto con i canali o una stringa CSS. Usa getColor per risolvere i riferimenti per nome.
 */
export class ColorScheme {
  private _name: string;
  private _colors: Record<ColorSchemeKey, ColorRGBA>;
  constructor(
    name: string,
    background1?: string,
    background2?: string,
    text1?: string,
    text2?: string,
    accent1?: string,
    accent2?: string,
    accent3?: string,
    accent4?: string,
    accent5?: string,
    accent6?: string,
    link?: string,
    followedLink?: string,
  ) {
    this._name = String(name ?? '');
    const given = [
      background1,
      background2,
      text1,
      text2,
      accent1,
      accent2,
      accent3,
      accent4,
      accent5,
      accent6,
      link,
      followedLink,
    ];
    this._colors = {} as Record<ColorSchemeKey, ColorRGBA>;
    // TASK 105 (trial probe): a scheme built without colour arguments holds fully
    // transparent slots `{a:0,r:0,g:0,b:0}` — the trial resolves such a slot to
    // `rgba(0,0,0,0)` rather than opaque black.
    COLOR_KEYS.forEach((key, index) => {
      this._colors[key] =
        given[index] !== undefined && given[index] !== null
          ? parseHex(String(given[index]))
          : { a: 0, r: 0, g: 0, b: 0 };
    });
  }
  name(value?: string): string | this {
    if (value === undefined) return this._name;
    this._name = String(value);
    return this;
  }
  /**
   * Resolves a theme colour reference (TASK 105, trial probes):
   * `'Accent 1'`/`'accent 1 80'`/`'text 2'`/`'hyperlink'` map onto the scheme's
   * colour table - the trial indexes `COLOR_KEYS` by display name plus number
   * (`background n` -> 0+n-1, `text n` -> 2+n-1, `accent n` -> 4+n-1), so
   * `accent 0` answers `textColor2` and out-of-range names fall through;
   * `followedhyperlink` (unspaced) answers the followed-link slot but the spaced
   * `'followed hyperlink'` passes through verbatim. Opaque slots resolve to a
   * lower-case hex string, slots stored with alpha < 255 to `rgba(r,g,b,a)`
   * (`rgba(0,0,0,0)` for a fresh scheme), tinted variants always to hex.
   * Percentages interpolate lightness in HSL space, matching the trial's numbers.
   */
  getColor(name: string): string {
    const text = String(name ?? '').trim();
    const match =
      /^(background|text|accent)\s(\d+(?:\.\d+)?)(?:\s(-?\d+(?:\.\d+)?))?$/i.exec(
        text,
      );
    let key: ColorSchemeKey | undefined;
    let tint = 0;
    if (match) {
      const base =
        match[1]!.toLowerCase() === 'background'
          ? 0
          : match[1]!.toLowerCase() === 'text'
            ? 2
            : 4;
      key = COLOR_KEYS[base + Number.parseInt(match[2]!, 10) - 1];
      tint = match[3] !== undefined ? Number(match[3]) : 0;
    } else if (/^hyperlink$/i.test(text)) key = 'hyperlink';
    else if (/^followedhyperlink$/i.test(text)) key = 'followedHyperlink';
    if (!key) return text;
    const color = this._colors[key];
    if (tint) return rgbToHex(hslTint(color, tint)).toLowerCase();
    if (color.a === 255) return rgbToHex(color).toLowerCase();
    const alpha = Math.round((color.a / 255) * 100) / 100;
    return `rgba(${color.r},${color.g},${color.b},${alpha})`;
  }
  /** @internal Channel record copy for a key. */
  _color(key: ColorSchemeKey): ColorRGBA {
    return { ...this._colors[key] };
  }
  /** @internal CSS colour for a key: hex when opaque, `rgba()` when the stored
   *  alpha is below 255 (TASK 105 trial probe: transparent scheme slots resolve
   *  to `rgba(0,0,0,0)`). */
  css(key: ColorSchemeKey): string {
    const color = this._colors[key];
    if (color.a === 255) return rgbToHex(color);
    const alpha = Math.round((color.a / 255) * 100) / 100;
    return `rgba(${color.r},${color.g},${color.b},${alpha})`;
  }
  private _accessor(
    key: ColorSchemeKey,
    value?: string | ColorRGBA,
  ): ColorRGBA | this {
    if (value === undefined) return this._color(key);
    this._colors[key] = toColor(value);
    return this;
  }
  /** Builds a scheme from a serialised record. */
  static fromJSON(json: Record<string, unknown> | undefined): ColorScheme {
    return new ColorScheme(String(json?.name ?? '')).fromJSON(json);
  }
}

installThemeMethods(ColorScheme.prototype, schemeMethods);
