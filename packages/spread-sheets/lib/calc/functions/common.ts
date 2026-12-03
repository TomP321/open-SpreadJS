/** Shared helpers for the built-in function library. */

export { entries, allEntries, rangeEntries } from './common-entries.ts';
export type { Entry } from './common-entries.ts';
export type { CoercionMode, NumberOptions } from './common-number-options.ts';
export { numbers } from './common-numbers.ts';
export { NUMBER_MODES } from './common-number-modes.ts';
export { numeric, forMath, integer } from './common-numeric.ts';
export { makeCriterion, matchesCriterion } from './common-criterion.ts';
export type { Criterion } from './common-criterion.ts';
export { wildcardToRegExp } from './common-wildcard.ts';
export { define, num, str, bool, int } from './common-definition.ts';
export type { DefinedFunction } from './common-definition.ts';
