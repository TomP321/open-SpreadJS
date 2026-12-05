import { parseColor, type RGBA } from '../colors.ts';
import {
  BASE14_FONTS,
  firstFontFamily,
  selectFont,
  winAnsiByteFor,
} from './pdf-fonts.ts';
import { resolveEmbeddedFont } from './fonts-manager.ts';
import type { EmbeddedTrueTypeFont } from './pdf-embedded.ts';
import type { TrueTypeFont } from './truetype.ts';
import { PdfLinearGradient, PdfPattern } from './pdf-resources.ts';
import { midColor } from './pdf-canvas-color.ts';
import type { Base14Key } from './pdf-canvas-state.ts';
import { PdfCanvasPaint } from './pdf-canvas-paint.ts';

export abstract class PdfCanvasTextMetrics extends PdfCanvasPaint {
  /* ------------------------------------------------------------- text API */

  /**
   * The text font for the current state (Task 17 order): registered family
   * face -> fallbackFont -> base-14 for WinAnsi text. Cached until the font
   * state changes; the base-14 vs embedded decision does not look at the
   * text itself, only the fallback to `?`-drawing per character does.
   */
  protected textFont(): EmbeddedTrueTypeFont | Base14Key {
    const { fontFamily, bold, italic } = this.state;
    if (
      this.textFontCache &&
      this.textFontKey === `${bold}|${italic}|${fontFamily}`
    )
      return this.textFontCache;
    const font: TrueTypeFont | null = resolveEmbeddedFont(
      fontFamily,
      bold,
      italic,
    );
    const resolved: EmbeddedTrueTypeFont | Base14Key = font
      ? this.pool.embeddedFont(font)
      : selectFont(
          firstFontFamily(fontFamily),
          this.state.fontSize,
          bold,
          italic,
        ).fontKey;
    this.textFontCache = resolved;
    this.textFontKey = `${bold}|${italic}|${fontFamily}`;
    return resolved;
  }

  /**
   * Offset (CSS px) from `fillText`'s `y` down to the alphabetic baseline for
   * the current `textBaseline`. With an embedded TrueType this reproduces
   * Blink's `TextMetrics::GetFontBaseline` (normalized typo ascender/descender
   * over a 1em box, LayoutUnit-quantized); the base-14 path keeps the AFM
   * metrics task 16 calibrated for the WinAnsi approximation.
   */
  protected baselineOffset(size: number): number {
    const font = this.textFont();
    const baseline = this.state.textBaseline;
    if (typeof font !== 'string') {
      switch (baseline) {
        case 'top':
          return font.font.canvasBaselineOffset(size, 'top');
        case 'middle':
          return font.font.canvasBaselineOffset(size, 'middle');
        case 'bottom':
        case 'ideographic':
          return font.font.canvasBaselineOffset(size, 'bottom');
        case 'hanging':
          return 0.8 * font.font.canvasBaselineOffset(size, 'top'); // Blink's documented fallback
        default:
          return 0;
      }
    }
    const metrics = BASE14_FONTS[font];
    const ascent = (metrics.ascender / 1000) * size;
    const descent = (-metrics.descender / 1000) * size;
    switch (baseline) {
      case 'top':
        return ascent;
      case 'hanging':
        return ascent - 0.05 * size;
      case 'middle':
        return (ascent - descent) / 2;
      case 'bottom':
      case 'ideographic':
        return -descent;
      default:
        return 0;
    }
  }

  /** Colour of a text run: gradients use their mid stop, patterns their average. */
  protected textPaint(): RGBA {
    const style = this.state.fillStyle;
    if (style instanceof PdfLinearGradient) {
      this.count('fillText:gradient');
      return midColor(style.stops);
    }
    if (style instanceof PdfPattern) {
      this.count('fillText:pattern');
      return parseColor(style.color) ?? [0, 0, 0, 1];
    }
    return parseColor(String(style)) ?? [0, 0, 0, 1];
  }

  /**
   * Width of one character in 1/1000 em under the resolved text font, with
   * missing code points counted and substituted by `?` (or the font default).
   */
  protected charWidthEm(code: number, missing: number[]): number {
    const font = this.textFont();
    if (typeof font === 'string') {
      const widths = BASE14_FONTS[font].widths;
      const byte = winAnsiByteFor(code);
      if (byte === null) {
        missing.push(code);
        return widths[0x3f]!;
      }
      return widths[byte]!;
    }
    const glyph = font.glyph(code, missing);
    return font.advanceInEm(glyph);
  }
}
