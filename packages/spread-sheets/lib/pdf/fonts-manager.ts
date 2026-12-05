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
import {
  type PdfFontFaces,
  registerFont,
  clearFontRegistry,
} from './font-registry.ts';
import {
  builtinFallbackFont,
  resolveFallbackFont,
  clearFontFallback,
} from './font-fallback.ts';
export {
  type PdfFontData,
  type PdfFontFaces,
  fontFamilies,
} from './font-registry.ts';
export { type PdfFontFallback } from './font-fallback.ts';
export { decodeBase64Font } from './font-data.ts';

/**
 * Registro condiviso dei font TrueType per l’esportazione PDF vettoriale tramite Workbook.savePDF.
 * Usa i metodi statici: registrazioni e fallback si applicano a tutti i workbook
 * del modulo, non solo al foglio in corso di esportazione.
 * @example
 * GC.Spread.Sheets.PDF.PDFFontsManager.registerFont('ReportFont', { normal: fontBytes });
 */
export class PDFFontsManager {
  /**
   * Registra le varianti di una famiglia di font da incorporare nel PDF. Il primo nome
   * di famiglia del font della cella che corrisponde a `name` (senza distinzione tra maiuscole e minuscole) seleziona il
   * font; se manca la variante grassetto/corsivo richiesta si usa quella registrata più vicina.
   * Registrare di nuovo lo stesso nome sostituisce le sue varianti.
   * @param {string} name - Nome CSS non vuoto della famiglia, ignorando maiuscole, minuscole e spazi ai bordi.
   * @param {PdfFontFaces} font - Almeno una variante TrueType, come testo base64, data URL o byte binari.
   * @throws se gli argomenti non sono validi o il programma del font non è leggibile.
   */
  static registerFont(name: string, font: PdfFontFaces): void {
    registerFont(name, font);
  }

  /**
   * Legge (senza argomenti) o imposta il fallback quando il font di una cella non è
   * registrato: nome di famiglia CSS, dati del font (base64/ArrayBuffer),
   * funzione provider o null per rimuoverlo. Puoi anche assegnare una funzione direttamente alla proprietà
   * (pattern avanzato documentato); in quel caso
   * `fallbackFont(cssFamilyList)` viene chiamata per ogni famiglia non registrata e
   * il valore restituito (dati del font) viene incorporato se valido. I risultati del provider sono memorizzati in cache
   * per famiglia e stile. Se non si trova una variante registrata o di fallback, l’esportazione
   * usa un’approssimazione base-14 e può sostituire i glifi non supportati.
   * @returns {unknown} - Con il metodo predefinito, il fallback corrente o appena assegnato.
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
export function resolveEmbeddedFont(
  familyList: string,
  bold: boolean,
  italic: boolean,
): TrueTypeFont | null {
  return resolveFallbackFont(
    PDFFontsManager,
    BUILTIN_FALLBACK_FONT,
    familyList,
    bold,
    italic,
  );
}

/** Clear all module-level state — unit tests only. */
export function resetPdfFontsForTesting(): void {
  clearFontRegistry();
  clearFontFallback();
  PDFFontsManager.fallbackFont = BUILTIN_FALLBACK_FONT;
}
