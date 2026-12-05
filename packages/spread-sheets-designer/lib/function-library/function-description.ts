import { functionCatalog } from '@mescius/spread-sheets/dist/gc.spread.sheets.internals.js';
import { getPath } from '../resolve.ts';

/** One-line description of a function, empty when unknown. */
export function functionDescription(name: string): string {
  return functionCatalog[name]?.description ?? '';
}

/**
 * Localized one-line description: the loaded resource language's
 * `functionDescriptions.<NAME>` subtree (Italian strings ship with
 * `-designer-resources-it`) wins; the English catalog is the fallback.
 * Dots in function names (`STDEV.P`) become underscores in the resource keys,
 * because the resource tree addresses leaves by dotted paths.
 */
export function functionDescriptionLocalized(
  resources: unknown,
  name: string,
): string {
  const found = getPath(
    resources,
    `functionDescriptions.${name.replace(/\./g, '_')}`,
  );
  return typeof found === 'string' && found !== ''
    ? found
    : functionDescription(name);
}
