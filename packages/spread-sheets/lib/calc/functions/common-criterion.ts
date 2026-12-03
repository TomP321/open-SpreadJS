import { ScalarValue, EvalContext } from '../evaluate.ts';
import { CalcError, dateToSerial, numberToText } from '../values.ts';
import { equalsLiteral, compareValueToTarget } from './common-criterion-comparison.ts';
import { wildcardToRegExp } from './common-wildcard.ts';

/** Compares values using the criteria syntax of COUNTIF/SUMIF. */
export interface Criterion {
  match(value: ScalarValue, ctx: EvalContext): boolean;
}

export function makeCriterion(criteria: ScalarValue): Criterion {
  if (criteria instanceof CalcError) {
    return {
      match(value) {
        return value instanceof CalcError && value.error === criteria.error;
      },
    };
  }
  if (criteria === null) {
    return { match: (value) => value === null || value === '' };
  }
  if (typeof criteria === 'number' || typeof criteria === 'boolean' || criteria instanceof Date) {
    const target = typeof criteria === 'number' ? criteria : criteria instanceof Date ? dateToSerial(criteria) : criteria;
    return { match: (value) => equalsLiteral(value, target) };
  }
  let text = String(criteria);
  let op: '=' | '<>' | '<' | '>' | '<=' | '>=';
  op = '=';
  const operator = /^(<=|>=|<>|=|<|>)/.exec(text);
  if (operator) {
    op = operator[1] as '=' | '<>' | '<' | '>' | '<=' | '>=';
    text = text.slice(operator[1]!.length);
  }
  let target: ScalarValue;
  if (/^(TRUE|FALSE)$/i.test(text)) target = text.toUpperCase() === 'TRUE';
  else if (text === '') target = null;
  else if (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(text)) target = Number(text);
  else target = text;
  if (op === '=' && typeof target === 'string' && /[*?~]/.test(target)) {
    const pattern = wildcardToRegExp(target);
    return {
      match: (value) => {
        if (value === null) return false;
        if (typeof value === 'string') return pattern.test(value);
        if (typeof value === 'number') return pattern.test(numberToText(value));
        if (typeof value === 'boolean') return pattern.test(value ? 'TRUE' : 'FALSE');
        return value instanceof CalcError && pattern.test(value.error);
      },
    };
  }
  if (op === '<>' && typeof target === 'string' && /[*?~]/.test(target)) {
    const pattern = wildcardToRegExp(target);
    return {
      match: (value) => {
        if (value === null) return true;
        if (typeof value === 'string') return !pattern.test(value);
        if (typeof value === 'number') return !pattern.test(numberToText(value));
        if (typeof value === 'boolean') return !pattern.test(value ? 'TRUE' : 'FALSE');
        return true;
      },
    };
  }
  return {
    match: (value) => {
      const comparison = compareValueToTarget(value, target, op);
      if (comparison === undefined) return false;
      switch (op) {
        case '=':
          return comparison === 0;
        case '<>':
          return comparison !== 0;
        case '<':
          return comparison < 0;
        case '>':
          return comparison > 0;
        case '<=':
          return comparison <= 0;
        case '>=':
          return comparison >= 0;
      }
    },
  };
}

/** Criteria that also matches errors literally (COUNTIF). */
export function matchesCriterion(criterion: Criterion, value: ScalarValue, ctx: EvalContext): boolean {
  return criterion.match(value, ctx);
}
