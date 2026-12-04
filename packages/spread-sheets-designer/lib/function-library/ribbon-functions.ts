import { ribbonCategoryFunctions } from './ribbon-category-functions.ts';

/** Gallery entries for a category: what the Formulas tab lists for it. */
export function ribbonFunctions(category: string): string[] {
  return ribbonCategoryFunctions[category] ?? [];
}
