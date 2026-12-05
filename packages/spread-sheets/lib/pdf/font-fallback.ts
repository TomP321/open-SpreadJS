import { type TrueTypeFont } from './truetype.ts';
import { type PdfFontData, registeredFont } from './font-registry.ts';
import { toFontBytes, parseFontData } from './font-data.ts';
import {
  type FallbackProvider,
  fallbackCache,
  callProvider,
} from './font-fallback-cache.ts';
import { type PDFFontsManager } from './fonts-manager.ts';

/** What `fallbackFont` accepts: bytes, a CSS family string, a provider, or null to clear. */
export type PdfFontFallback =
  | string
  | ArrayBuffer
  | ArrayBufferView
  | ((font: string) => PdfFontData | null | undefined)
  | null;

let fallbackSetting: PdfFontFallback | null = null;
let fallbackParsed: TrueTypeFont | null = null;
let fallbackCss: string | null = null;
/** The raw value last seen in an overridden `fallbackFont` property. */
let observedOverride: unknown = undefined;

/**
 * The effective fallback provider: the user-replaced property (docs pattern),
 * the provider passed to the built-in setter, or null. A property replaced
 * with non-function data behaves like a provider that always returns it.
 */
function effectiveProvider(
  manager: typeof PDFFontsManager,
  builtin: typeof PDFFontsManager.fallbackFont,
): FallbackProvider | null {
  if (manager.fallbackFont !== builtin) {
    const value: unknown = manager.fallbackFont;
    if (observedOverride !== value) {
      observedOverride = value;
      fallbackCache.clear();
    }
    // The runtime override may be a provider with an unexpressible signature on the static method.
    if (typeof value === 'function') return value as FallbackProvider;
    // Direct data overrides are validated by callProvider's existing font-data parsing.
    return () => value as PdfFontData | null | undefined;
  }
  if (typeof fallbackSetting === 'function') return fallbackSetting;
  return null;
}

/**
 * Resolve the embedded font for a CSS font-family list (Task 17 step 3):
 * registered family -> fallbackFont -> null (the caller uses base-14).
 */
export function resolveFallbackFont(
  manager: typeof PDFFontsManager,
  builtin: typeof PDFFontsManager.fallbackFont,
  familyList: string,
  bold: boolean,
  italic: boolean,
): TrueTypeFont | null {
  const provider = effectiveProvider(manager, builtin);
  if (provider)
    return (
      registeredFont(familyList, bold, italic) ??
      callProvider(provider, familyList, bold, italic)
    );
  return (
    registeredFont(familyList, bold, italic) ??
    fallbackParsed ??
    (fallbackCss ? registeredFont(fallbackCss, bold, italic) : null)
  );
}

/** The built-in getter/setter behaviour of the `fallbackFont` property. */
export function builtinFallbackFont(...args: unknown[]): unknown {
  if (args.length === 0) return fallbackSetting;
  // The variadic public getter/setter accepts unknown; the branches below validate the fallback value.
  const value = args[0] as PdfFontFallback;
  fallbackCache.clear();
  fallbackParsed = null;
  fallbackCss = null;
  if (value === null || value === undefined || value === '') {
    fallbackSetting = null;
    return null;
  }
  if (typeof value === 'function') {
    fallbackSetting = value;
    return value;
  }
  if (toFontBytes(value)) {
    fallbackParsed = parseFontData(value, 'PDFFontsManager.fallbackFont');
    fallbackSetting = value;
    return value;
  }
  if (typeof value === 'string') {
    fallbackCss = value;
    fallbackSetting = value;
    return value;
  }
  throw new TypeError(
    'PDFFontsManager.fallbackFont: expected a font family string, font data or a provider function.',
  );
}

export function clearFontFallback(): void {
  fallbackCache.clear();
  fallbackSetting = null;
  fallbackParsed = null;
  fallbackCss = null;
  observedOverride = undefined;
}
