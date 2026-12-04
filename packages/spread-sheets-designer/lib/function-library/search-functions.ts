import { functionCatalog } from '@mescius/spread-sheets/dist/gc.spread.sheets.internals.js';
import { activeCalcLanguage } from './calc-language.ts';
import { allFunctions } from './all-functions.ts';

/**
 * Names matching the search text, in the trial's `Recommended` order: functions
 * whose name starts with the text (alphabetically), then the ones merely
 * containing it, then the ones whose description mentions it.
 */
export function searchFunctions(search: string): string[] {
  const needle = String(search ?? '').trim().toLowerCase();
  if (!needle) return [...allFunctions];
  const language = activeCalcLanguage();
  const prefix: string[] = [];
  const inside: string[] = [];
  const described: string[] = [];
  for (const name of allFunctions) {
    const lower = name.toLowerCase();
    const localized = language ? (language.englishToFunction(name) ?? name).toLowerCase() : lower;
    if (lower.startsWith(needle) || localized.startsWith(needle)) prefix.push(name);
    else if (lower.includes(needle) || localized.includes(needle)) inside.push(name);
    else if ((functionCatalog[name]?.description ?? '').toLowerCase().includes(needle)) described.push(name);
  }
  // TASK 108 (Italian probe): each group is ordered by the VISIBLE name — in Italian
  // `MEDIA` precedes `MEDIA.DEV` although the catalogue order (canonical English) puts
  // AVEDEV first; alphabetical English order (the trial's `average` probe) is unchanged.
  const display = (name: string): string => (language ? (language.englishToFunction(name) ?? name) : name).toLowerCase();
  for (const group of [prefix, inside, described]) group.sort((a, b) => (display(a) < display(b) ? -1 : display(a) > display(b) ? 1 : 0));
  return [...prefix, ...inside, ...described];
}
