/*
 * `GC.Spread.Sheets.PDF.PDFFontsManager` (Task 17): the global registry of
 * TrueType fonts embedded into PDFs by `Workbook.savePDF`.
 *
 * Contract (official d.ts + https://developer.mescius.com/spreadjs/api/
 * classes/GC.Spread.Sheets.PDF.PDFFontsManager):
 * - `registerFont(name, { normal?, bold?, italic?, boldItalic? })` registers
 *   the family's faces; every face is the font program as a base64 string (a
 *   `data:` URL prefix is tolerated) or an `ArrayBuffer`/typed array. Faces
 *   are parsed (and rejected with a clear error) at registration time.
 * - `fallbackFont` is BOTH a static getter/setter and — as the docs example
 *   shows — a function the user may replace entirely:
 *     `PDFFontsManager.fallbackFont = function (font) { return base64...; }`
 *   Called with no argument the built-in function reports the current
 *   fallback; with one it sets it (`null`/empty clears). The value is either
 *   a CSS font-family string (re-resolved through the registry), font bytes
 *   (used directly) or a provider function `(cssFont: string) => bytes | null`
 *   invoked for every unregistered family (results cached per family+style).
 *   Replacing the property with a function activates the provider directly;
 *   replacing it with bytes uses them for every unregistered family.
 *
 * Text drawing resolves a font as: registered family -> fallbackFont ->
 * base-14 WinAnsi approximation -> `?` (counted in the export report).
 * The registry is module-level state, shared by every workbook, like the
 * official one.
 */
import { type TrueTypeFont } from './truetype.ts';
import { type PdfFontFaces, registerFont, clearFontRegistry } from './font-registry.ts';
import { builtinFallbackFont, resolveFallbackFont, clearFontFallback } from './font-fallback.ts';
export { type PdfFontData, type PdfFontFaces, fontFamilies } from './font-registry.ts';
export { type PdfFontFallback } from './font-fallback.ts';
export { decodeBase64Font } from './font-data.ts';

/**
 * Shared TrueType font registry for vector PDF export via Workbook.savePDF.
 * Use the static methods: the registrations and fallback affect every workbook
 * in this module, not just the sheet currently being exported.
 * @example
 * GC.Spread.Sheets.PDF.PDFFontsManager.registerFont('ReportFont', { normal: fontBytes });
 */
export class PDFFontsManager {
  /**
   * Register the faces of one font family for PDF embedding. The first family
   * name of a cell font that matches `name` (case-insensitive) selects this
   * font; faces missing for the requested bold/italic style take the nearest
   * registered face. Re-registering a name replaces its faces.
   * @param name Non-empty CSS family name, matched without case or surrounding whitespace.
   * @param font At least one TrueType face, as base64 text, data URL or binary bytes.
   * @throws Invalid arguments or an unreadable font program.
   */
  static registerFont(name: string, font: PdfFontFaces): void {
    registerFont(name, font);
  }

  /**
   * Get (no argument) or set the fallback used when a cell font is not
   * registered: a CSS family string, font data (base64/ArrayBuffer), a
   * provider function, or null to clear. Assigning a function to the property
   * itself (the documented advanced pattern) works as well; then
   * `fallbackFont(cssFamilyList)` is called for every unregistered family and
   * its return value (font data) is embedded if valid. Provider results are cached
   * per family and style. If no registered or fallback face resolves, export
   * uses a base-14 approximation and may substitute unsupported glyphs.
   * @returns With the built-in method, the current or newly assigned fallback.
   */
  static fallbackFont(...args: unknown[]): unknown {
    // Rest forwarding preserves the arity: zero arguments is the getter, one the setter.
    return builtinFallbackFont(...args);
  }
}

/** Reference to the untouched built-in function, for override detection. */
const BUILTIN_FALLBACK_FONT = PDFFontsManager.fallbackFont;

/**
 * Resolve the embedded font for a CSS font-family list (Task 17 step 3):
 * registered family -> fallbackFont -> null (the caller uses base-14).
 */
export function resolveEmbeddedFont(familyList: string, bold: boolean, italic: boolean): TrueTypeFont | null {
  return resolveFallbackFont(PDFFontsManager, BUILTIN_FALLBACK_FONT, familyList, bold, italic);
}

/** Clear all module-level state — unit tests only. */
export function resetPdfFontsForTesting(): void {
  clearFontRegistry();
  clearFontFallback();
  PDFFontsManager.fallbackFont = BUILTIN_FALLBACK_FONT;
}
