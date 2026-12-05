import {
  getActiveCalcLanguagePackage,
  type LanguagePackage,
} from '../calc/language-packages.ts';

/** The active calc language package (TASK 89), shared by the hints, tooltip and overlay. */
export function activeCalcLanguage(): LanguagePackage | undefined {
  return getActiveCalcLanguagePackage();
}

/** Display form of a canonical function name under the active package. */
export function functionDisplayName(
  name: string,
  language = activeCalcLanguage(),
): string {
  return (language?.englishToFunction(name) ?? name).toUpperCase();
}

/** Canonical English name of a possibly localized display name. */
export function functionCanonicalName(
  name: string,
  language = activeCalcLanguage(),
): string {
  return language?.functionToEnglish(name) ?? name.toUpperCase();
}

/** Character that separates function arguments in the active grammar. */
export function functionListSeparator(language = activeCalcLanguage()): string {
  return language?.listSeparator ?? ',';
}

/** One pattern for identifier-ish text including accented localized names (SOMMA, MEDIA.PIÙ.SE). */
export const identifierCharClass = `[A-Za-z_\\u0080-\\uFFFF][A-Za-z0-9_.\\u0080-\\uFFFF]*`;
