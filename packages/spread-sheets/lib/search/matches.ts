import { GC } from '../generated/enums.ts';

const { SearchFlags } = GC.Spread.Sheets.Search;

/** Wildcards, exact match and case sensitivity as the trial applies them. */
export function matches(text: string, needle: string, flags: number): boolean {
  const ignoreCase = (flags & SearchFlags.ignoreCase) !== 0;
  const exact = (flags & SearchFlags.exactMatch) !== 0;
  const wildCards = (flags & SearchFlags.useWildCards) !== 0;
  let haystack = text;
  let pattern = needle;
  if (ignoreCase) {
    haystack = haystack.toLowerCase();
    pattern = pattern.toLowerCase();
  }
  if (wildCards) {
    // The pattern is matched against the whole text: `a*a` finds `alpha` and
    // not `ALPHAx`, whichever way the scan runs (probe item `search-8`).
    const source = pattern
      .replace(/[.+^${}()|[\]\\]/g, '\\$&')
      .replace(/\*/g, '[\\s\\S]*')
      .replace(/\?/g, '.');
    return new RegExp(`^${source}$`).test(haystack);
  }
  return exact ? haystack === pattern : haystack.includes(pattern);
}
