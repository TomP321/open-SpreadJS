import type { LanguagePackage, LanguagePackageData } from './language-packages.ts';
import { makePackage } from './language-package-builder.ts';

const registry = new Map<string, LanguagePackage>();

let active: LanguagePackage | undefined;

/** Registers (or replaces) a language package. Called by the languagepackages add-in. */
export function registerCalcLanguagePackage(data: LanguagePackageData): void {
  registry.set(data.languageName.toLowerCase(), makePackage(data));
}

/**
 * Merges localized function descriptions into an already-registered package (keys = canonical
 * English names, e.g. 'SUM' or 'STDEV.P'). Used by UI resource packages that ship the formula
 * documentation (the Designer's Italian resources) after the calc package was registered.
 * Returns false when the language has no registered package (caller may retry later).
 */
export function addCalcLanguagePackageDescriptions(
  languageName: string,
  descriptions: Record<string, string>,
): boolean {
  const pkg = registry.get(languageName.toLowerCase());
  if (!pkg) return false;
  for (const [english, text] of Object.entries(descriptions)) {
    pkg._descriptions.set(english.toUpperCase(), text);
  }
  return true;
}

/** Returns the registered package for `name`, or undefined. */
export function getCalcLanguagePackage(name: string): LanguagePackage | undefined {
  return registry.get(name.toLowerCase());
}

/** Names of all registered packages. */
export function registeredCalcLanguagePackageNames(): string[] {
  return [...registry.values()].map((pkg) => pkg.languageName);
}

/**
 * `GC.Spread.CalcEngine.LanguagePackages.languagePackages` implementation.
 * With a name: activates that registered package and returns its name (undefined when the
 * name is unknown, leaving the previous package active). Without a name: returns the active
 * package name, or undefined while no package is active (the pre-add-in core behaviour).
 * Passing null/empty deactivates the package (back to plain English formulas).
 */
export function languagePackages(languageName?: string | null): string | undefined {
  if (languageName === undefined) return active?.languageName;
  if (languageName === null || languageName === '') {
    active = undefined;
    return undefined;
  }
  const pkg = registry.get(String(languageName).toLowerCase());
  if (!pkg) return undefined;
  active = pkg;
  return pkg.languageName;
}

/** The package the lexer/parser/renderer must follow, or undefined for plain English. */
export function getActiveCalcLanguagePackage(): LanguagePackage | undefined {
  return active;
}

/** Test helper: forget registrations and the active package. */
export function resetCalcLanguagePackages(): void {
  registry.clear();
  active = undefined;
}
