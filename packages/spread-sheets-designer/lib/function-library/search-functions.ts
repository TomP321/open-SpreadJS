import { functionCatalog } from '@mescius/spread-sheets/dist/gc.spread.sheets.internals.js';
import { activeCalcLanguage } from './calc-language.ts';
import { allFunctions } from './all-functions.ts';

/**
 * Names matching the search text, in the trial's `Recommended` order: functions
 * whose name starts with the text (alphabetically), then the ones merely
 * containing it, then the ones whose description mentions it.
 */
export function searchFunctions(search: string): string[] {
  const query = String(search ?? '')
    .trim()
    .toLowerCase();
  if (!query) return [...allFunctions];
  const language = activeCalcLanguage();
  const prefixMatches: string[] = [];
  const substringMatches: string[] = [];
  const descriptionMatches: string[] = [];
  for (const name of allFunctions) {
    const canonicalName = name.toLowerCase();
    const localized = language
      ? (language.englishToFunction(name) ?? name).toLowerCase()
      : canonicalName;
    if (canonicalName.startsWith(query) || localized.startsWith(query))
      prefixMatches.push(name);
    else if (canonicalName.includes(query) || localized.includes(query))
      substringMatches.push(name);
    else if (
      (functionCatalog[name]?.description ?? '').toLowerCase().includes(query)
    )
      descriptionMatches.push(name);
  }
  // TASK 108 (Italian probe): each group is ordered by the VISIBLE name — in Italian
  // `MEDIA` precedes `MEDIA.DEV` although the catalogue order (canonical English) puts
  // AVEDEV first; alphabetical English order (the trial's `average` probe) is unchanged.
  const display = (name: string): string =>
    (language
      ? (language.englishToFunction(name) ?? name)
      : name
    ).toLowerCase();
  for (const group of [prefixMatches, substringMatches, descriptionMatches]) {
    group.sort((left, right) => {
      if (display(left) < display(right)) return -1;
      return display(left) > display(right) ? 1 : 0;
    });
  }
  return [...prefixMatches, ...substringMatches, ...descriptionMatches];
}
