import { TextCompare, Compare } from './condition-enums.ts';
import { asNumber, asText } from './condition-conversion.ts';

export function textMatches(
  actual: string,
  expected: string,
  operator: number,
  ignoreCase = true,
): boolean {
  const actualValue = ignoreCase ? actual.toLowerCase() : actual;
  const expectedValue = ignoreCase ? expected.toLowerCase() : expected;
  switch (operator) {
    case TextCompare.equalsTo:
      return actualValue === expectedValue;
    case TextCompare.notEqualsTo:
      return actualValue !== expectedValue;
    case TextCompare.beginsWith:
      return actualValue.startsWith(expectedValue);
    case TextCompare.doesNotBeginWith:
      return !actualValue.startsWith(expectedValue);
    case TextCompare.endsWith:
      return actualValue.endsWith(expectedValue);
    case TextCompare.doesNotEndWith:
      return !actualValue.endsWith(expectedValue);
    case TextCompare.contains:
      return actualValue.includes(expectedValue);
    case TextCompare.doesNotContain:
      return !actualValue.includes(expectedValue);
    default:
      return false;
  }
}

export function compareValues(
  actual: unknown,
  expected: unknown,
  operator: number,
): boolean {
  if (actual instanceof Date || expected instanceof Date) {
    const actualValue =
      actual instanceof Date ? actual.getTime() : asNumber(actual);
    const expectedValue =
      expected instanceof Date ? expected.getTime() : asNumber(expected);
    if (Number.isNaN(actualValue) || Number.isNaN(expectedValue)) return false;
    return compareNumbers(actualValue, expectedValue, operator);
  }
  if (typeof actual === 'number' || typeof expected === 'number') {
    const actualValue = asNumber(actual);
    const expectedValue = asNumber(expected);
    if (Number.isNaN(actualValue) || Number.isNaN(expectedValue)) return false;
    return compareNumbers(actualValue, expectedValue, operator);
  }
  const actualValue = asText(actual).toLowerCase();
  const expectedValue = asText(expected).toLowerCase();
  switch (operator) {
    case Compare.equalsTo:
      return actualValue === expectedValue;
    case Compare.notEqualsTo:
      return actualValue !== expectedValue;
    case Compare.greaterThan:
      return actualValue > expectedValue;
    case Compare.greaterThanOrEqualsTo:
      return actualValue >= expectedValue;
    case Compare.lessThan:
      return actualValue < expectedValue;
    case Compare.lessThanOrEqualsTo:
      return actualValue <= expectedValue;
    default:
      return false;
  }
}

export function compareNumbers(
  a: number,
  b: number,
  operator: number,
): boolean {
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
