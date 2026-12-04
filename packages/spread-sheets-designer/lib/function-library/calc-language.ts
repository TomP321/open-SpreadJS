import { functionCatalog } from '@mescius/spread-sheets/dist/gc.spread.sheets.internals.js';
import type { LanguagePackage } from '@mescius/spread-sheets/dist/gc.spread.sheets.internals.js';
import { designerCore } from '../core-internals.ts';
import { getPath, getResources } from '../resolve.ts';

/* ---------------------------------------------------------------------------
 * TASK 89: localization of the function UI through the active calc language
 * package. The data (category lists, dialog state, command names) stays
 * canonical English; only display names, argument separators and descriptions
 * follow the package, so everything round-trips through the engine unchanged.
 * The live registry lives in the core bundle, so the package object is read
 * from `GC.Spread.CalcEngine.LanguagePackages._activeLanguagePackage()`.
 * ------------------------------------------------------------------------- */

/** View of the core's hidden language-package accessors (our extension of the d.ts surface). */
interface LanguagePackagesAccess {
  _activeLanguagePackage?: () => LanguagePackage | undefined;
  _addDescriptions?: (languageName: string, descriptions: Record<string, string>) => boolean;
}

function languagePackagesAccess(): LanguagePackagesAccess | undefined {
  const calcEngine = designerCore()?.Spread?.CalcEngine as { LanguagePackages?: LanguagePackagesAccess } | undefined;
  return calcEngine?.LanguagePackages;
}

/** The active calc language package (undefined = plain English). */
export function activeCalcLanguage(): LanguagePackage | undefined {
  const language = languagePackagesAccess()?._activeLanguagePackage?.();
  if (language) syncCalcLanguageDescriptions(language);
  return language;
}

/** The resource subtree each package's descriptions were last filled from (changed subtree re-syncs). */
const syncedDescriptions = new WeakMap<LanguagePackage, object>();

/**
 * The autocomplete popup renders inside the CORE, so the loaded resource language's
 * `functionDescriptions` subtree must be merged into the active calc language package once —
 * through the core's own `_addDescriptions` accessor, which keeps everything in the core
 * bundle's live registry (importing the mutator value here would inline a SECOND registry).
 * Resource keys spell dots as underscores (`STDEV_P`); only names that the catalog really
 * writes with a dot are reversed, so genuine underscore names (`BC_CODABAR`) survive untouched.
 */
export function syncCalcLanguageDescriptions(language: LanguagePackage): void {
  const subtree = getPath(getResources(), 'functionDescriptions');
  if (!subtree || typeof subtree !== 'object') return;
  if (syncedDescriptions.get(language) === subtree) return;
  syncedDescriptions.set(language, subtree);
  const dotted = new Map<string, string>();
  for (const key of Object.keys(functionCatalog)) {
    const under = key.replace(/\./g, '_');
    if (under !== key) dotted.set(under, key);
  }
  const map: Record<string, string> = {};
  for (const [key, text] of Object.entries(subtree as Record<string, unknown>)) {
    if (typeof text !== 'string' || text === '') continue;
    map[dotted.get(key) ?? key] = text;
  }
  languagePackagesAccess()?._addDescriptions?.(language.languageName, map);
}

/** Eager entry point used at Designer startup (no-op while no package is active). */
export function syncCalcLanguageDescriptionsForActivePackage(): void {
  activeCalcLanguage();
}

/** The name a gallery/dialog shows and inserts (`SUM` -> `SOMMA` under `it`). */
export function functionDisplayName(name: string, language = activeCalcLanguage()): string {
  return (language?.englishToFunction(name) ?? name).toUpperCase();
}

/** The character that separates arguments in the active grammar (`,` or `;`). */
export function functionListSeparator(language = activeCalcLanguage()): string {
  return language?.listSeparator ?? ',';
}
