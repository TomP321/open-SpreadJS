import { instanceProperties } from '../not-implemented.ts';

/** Expression tree node types from the public enum (const assertion preserves literal member types). */
export const ExpressionType = {
  unknow: 0,
  reference: 1,
  number: 2,
  string: 3,
  boolean: 4,
  error: 5,
  array: 6,
  function: 7,
  name: 8,
  operator: 9,
  parentheses: 10,
  missingArgument: 11,
  expand: 12,
  structReference: 13,
  LocalName: 100,
} as const;

export class Expression {
  // TASK 102: declared data property — the standard lazy prototype accessor keeps the
  // member descriptor real; expressions built by the parser store their own `type`.
  declare type: number;
  [key: string]: unknown;
  constructor(type?: number) {
    if (type !== undefined) this.type = type;
  }
}
instanceProperties(Expression, 'type');

// Preserve the public literal flag types rather than widening them to number.
export const RangeReferenceRelative = {
  allAbsolute: 0,
  startRowRelative: 1,
  startColRelative: 2,
  endRowRelative: 4,
  endColRelative: 8,
  rowRelative: 5,
  colRelative: 10,
  allRelative: 15,
} as const;
