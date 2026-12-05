import { getPath } from '../resolve.ts';

/**
 * TASK 87: display labels for the (data-bearing, English) category names through
 * the `ribbon.functionCategories` resource subtree, so a language package relabels
 * the Insert Function dialog and the Formulas tab galleries without touching keys.
 */
const CATEGORY_LABEL_KEYS: Record<string, string> = {
  All: 'all',
  Recommended: 'recommended',
  Database: 'database',
  'Date and Time': 'dateTime',
  Engineering: 'engineering',
  Financial: 'financial',
  Information: 'information',
  Logical: 'logical',
  'Lookup and Reference': 'lookupReference',
  'Math and Trigonometry': 'mathTrig',
  Statistical: 'statistical',
  Text: 'text',
  Web: 'web',
};
export function functionCategoryDisplay(
  resources: unknown,
  category: string,
): string {
  const key = CATEGORY_LABEL_KEYS[category];
  if (!key) return category;
  const found = getPath(resources, `ribbon.functionCategories.${key}`);
  return typeof found === 'string' && found !== '' ? found : category;
}
