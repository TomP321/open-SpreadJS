/** Logical, lookup-ish information and dynamic-array helper functions. */
import { type DefinedFunction } from './common.ts';
import { LOGICAL_IF_FUNCTIONS } from './logical-if-functions.ts';
import { LOGICAL_ERROR_FUNCTIONS } from './logical-error-functions.ts';
import { LOGICAL_BRANCH_FUNCTIONS } from './logical-branch-functions.ts';
import { LOGICAL_BOOLEAN_FUNCTIONS } from './logical-boolean-functions.ts';
import { LOGICAL_PREDICATE_FUNCTIONS } from './logical-predicate-functions.ts';
import { LOGICAL_TYPE_FUNCTIONS } from './logical-type-functions.ts';
import { LOGICAL_REFERENCE_FUNCTIONS } from './logical-reference-functions.ts';
import { LOGICAL_LAMBDA_FUNCTIONS } from './logical-lambda-functions.ts';

export const LOGICAL_FUNCTIONS: DefinedFunction[] = [
  ...LOGICAL_IF_FUNCTIONS,
  ...LOGICAL_ERROR_FUNCTIONS,
  ...LOGICAL_BRANCH_FUNCTIONS,
  ...LOGICAL_BOOLEAN_FUNCTIONS,
  ...LOGICAL_PREDICATE_FUNCTIONS,
  ...LOGICAL_TYPE_FUNCTIONS,
  ...LOGICAL_REFERENCE_FUNCTIONS,
  ...LOGICAL_LAMBDA_FUNCTIONS,
];

export { LOGICAL_FUNCTIONS as INFO_FUNCTIONS };
export type { Worksheet } from '../../worksheet.ts';
