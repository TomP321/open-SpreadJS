import type { FindSearchOptions as SearchOptions } from '../designer-api.ts';

export function regexFor(text: string, options: SearchOptions): RegExp {
  let pattern = options.useWildcards
    ? text
        .replace(/[.+^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '.*')
        .replace(/\?/g, '.')
    : text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (options.matchExactly) pattern = `^${pattern}$`;
  return new RegExp(pattern, options.matchCase ? '' : 'i');
}

export function cellReference(row: number, col: number): string {
  let label = '';
  for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26))
    label = String.fromCharCode(65 + ((n - 1) % 26)) + label;
  return `${label}${row + 1}`;
}
