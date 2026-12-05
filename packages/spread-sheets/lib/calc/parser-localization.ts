import {
  getActiveCalcLanguagePackage,
  type LanguagePackage,
} from './language-packages.ts';
import { parseFormula } from './parser-grammar.ts';
import { astToText } from './parser-render.ts';

const localizationCache = new Map<string, string>();

/**
 * Parses user-typed formula text with the active calc language package's grammar (falling
 * back to the invariant English grammar) and returns the canonical English text used for
 * storage. Non-formula or unparseable text is returned unchanged.
 */
export function normalizeFormulaText(userText: string, r1c1 = false): string {
  const language = getActiveCalcLanguagePackage();
  const stripped = userText.startsWith('=') ? userText.slice(1) : userText;
  if (!language) return stripped;
  try {
    return astToText(parseFormula(stripped, { r1c1, language }), { r1c1 });
  } catch {
    return stripped;
  }
}

/**
 * Re-renders canonical (English) formula text into a package's localized display form
 * (`SUM(A1,1.5)` -> `SOMMA(A1;1,5)`). Falls back to the input text if it cannot be read.
 */
export function localizeFormulaText(
  canonical: string,
  language: LanguagePackage | undefined,
  r1c1 = false,
): string {
  if (!language) return canonical;
  const key = `${language.languageName}\u0000${r1c1 ? 'R1C1' : 'A1'}\u0000${canonical}`;
  const cached = localizationCache.get(key);
  if (cached !== undefined) return cached;
  let localized = canonical;
  try {
    localized = astToText(parseFormula(canonical, { r1c1 }), {
      r1c1,
      language,
    });
  } catch {
    // Never break a display path on text this renderer cannot read.
  }
  if (localizationCache.size > 4000) localizationCache.clear();
  localizationCache.set(key, localized);
  return localized;
}
