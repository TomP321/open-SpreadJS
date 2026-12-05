import { type TrueTypeFont } from './truetype.ts';
import { type PdfFontData, registeredFont } from './font-registry.ts';
import { toFontBytes, parseFontData } from './font-data.ts';

export type FallbackProvider = (font: string) => PdfFontData | null | undefined;

/** Cache of resolved fallback fonts, keyed by `familyList|flags`. */
export const fallbackCache = new Map<string, TrueTypeFont | null>();

export function callProvider(
  provider: FallbackProvider,
  familyList: string,
  bold: boolean,
  italic: boolean,
): TrueTypeFont | null {
  const cacheKey = `${familyList}|${bold ? 'b' : ''}${italic ? 'i' : ''}`;
  if (fallbackCache.has(cacheKey)) {
    // TASK 129: refresh LRU position (the family list varies per printed sheet,
    // so the keys are unbounded in a long session).
    const hit = fallbackCache.get(cacheKey) ?? null;
    fallbackCache.delete(cacheKey);
    fallbackCache.set(cacheKey, hit);
    return hit;
  }
  let font: TrueTypeFont | null = null;
  try {
    const result = provider(familyList);
    const bytes = toFontBytes(result);
    if (bytes) font = parseFontData(bytes, 'PDFFontsManager.fallbackFont');
    else if (typeof result === 'string' && result.trim())
      font = registeredFont(result, bold, italic);
  } catch (error) {
    console.warn(
      `Sheetsmith savePDF: PDFFontsManager.fallbackFont threw: ${String(error)}`,
    );
  }
  fallbackCache.set(cacheKey, font);
  // TASK 129: bounded LRU — keys are arbitrary font-family lists seen while printing.
  while (fallbackCache.size > 256) {
    const oldest = fallbackCache.keys().next();
    if (oldest.done) break;
    fallbackCache.delete(oldest.value);
  }
  return font;
}
