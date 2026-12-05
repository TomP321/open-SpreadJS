import {
  allCategory,
  functionCategories,
  recommendedCategory,
} from './category-names.ts';
import { categoryFunctions } from './category-functions.ts';
import { allFunctions } from './all-functions.ts';
import { searchFunctions } from './search-functions.ts';

/**
 * Rows of the dialog's Function List for a category. Only the `Recommended`
 * gallery follows the search text: selecting one of the real categories shows
 * that whole category, even while the search box still holds a word (verified in
 * the trial's open dialog).
 */
export function categoryList(category: string, search = ''): string[] {
  if (category === recommendedCategory) return searchFunctions(search);
  if (category === allCategory) return [...allFunctions];
  return [...(categoryFunctions[category] ?? [])];
}

/** The dialog's category column: `Recommended` joins the list while searching. */
export function dialogCategories(search: string): string[] {
  return String(search ?? '').trim()
    ? [recommendedCategory, allCategory, ...functionCategories]
    : [allCategory, ...functionCategories];
}

/** Category a function belongs to; `All` when the library does not know it. */
export function categoryOf(name: string): string {
  for (const category of functionCategories)
    if (categoryFunctions[category]?.includes(name)) return category;
  return allCategory;
}
