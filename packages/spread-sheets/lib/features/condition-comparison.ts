import { TextCompare, Compare } from './condition-enums.ts';
import { asNumber, asText } from './condition-conversion.ts';

export function textMatches(actual: string, expected: string, operator: number, ignoreCase = true): boolean {
  const a = ignoreCase ? actual.toLowerCase() : actual;
  const b = ignoreCase ? expected.toLowerCase() : expected;
  switch (operator) {
    case TextCompare.equalsTo:
      return a === b;
    case TextCompare.notEqualsTo:
      return a !== b;
    case TextCompare.beginsWith:
      return a.startsWith(b);
    case TextCompare.doesNotBeginWith:
      return !a.startsWith(b);
    case TextCompare.endsWith:
      return a.endsWith(b);
    case TextCompare.doesNotEndWith:
      return !a.endsWith(b);
    case TextCompare.contains:
      return a.includes(b);
    case TextCompare.doesNotContain:
      return !a.includes(b);
    default:
      return false;
  }
}

export function compareValues(actual: unknown, expected: unknown, operator: number): boolean {
  if (actual instanceof Date || expected instanceof Date) {
    const a = actual instanceof Date ? actual.getTime() : asNumber(actual);
    const b = expected instanceof Date ? expected.getTime() : asNumber(expected);
    if (Number.isNaN(a) || Number.isNaN(b)) return false;
    return compareNumbers(a, b, operator);
  }
  if (typeof actual === 'number' || typeof expected === 'number') {
    const a = asNumber(actual);
    const b = asNumber(expected);
    if (Number.isNaN(a) || Number.isNaN(b)) return false;
    return compareNumbers(a, b, operator);
  }
  const a = asText(actual).toLowerCase();
  const b = asText(expected).toLowerCase();
  switch (operator) {
    case Compare.equalsTo:
      return a === b;
    case Compare.notEqualsTo:
      return a !== b;
    case Compare.greaterThan:
      return a > b;
    case Compare.greaterThanOrEqualsTo:
      return a >= b;
    case Compare.lessThan:
      return a < b;
    case Compare.lessThanOrEqualsTo:
      return a <= b;
    default:
      return false;
  }
}

export function compareNumbers(a: number, b: number, operator: number): boolean {
  switch (operator) {
    case Compare.equalsTo:
      return a === b;
    case Compare.notEqualsTo:
      return a !== b;
    case Compare.greaterThan:
      return a > b;
    case Compare.greaterThanOrEqualsTo:
      return a >= b;
    case Compare.lessThan:
      return a < b;
    case Compare.lessThanOrEqualsTo:
      return a <= b;
    default:
      return false;
  }
}
