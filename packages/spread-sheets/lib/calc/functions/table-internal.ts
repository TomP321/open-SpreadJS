/**
 * TASK 124: the trial's remaining built-ins — report/table helpers, the REGEX family,
 * DBCS, DATEPART, PERCENTOF and small reference-specific utilities. Every error code
 * and coercion rule below was measured black-box on the official 19.2.5 trial
 * (setFormula + getValue battery, .probe/t124).
 */
import { type DefinedFunction } from './common.ts';
import { TABLE_INTERNAL_SCALAR_FUNCTIONS } from './table-internal-scalar-functions.ts';
import { TABLE_INTERNAL_PERCENTILE_FUNCTIONS } from './table-internal-percentile-functions.ts';
import { TABLE_INTERNAL_OUTLINE_FUNCTIONS } from './table-internal-outline-functions.ts';
import { TABLE_INTERNAL_UTILITY_FUNCTIONS } from './table-internal-utility-functions.ts';
import { TABLE_INTERNAL_CONTEXT_FUNCTIONS } from './table-internal-context-functions.ts';
import { TABLE_INTERNAL_REPORT_FUNCTIONS } from './table-internal-report-functions.ts';
import { TABLE_INTERNAL_PREVIEW_FUNCTIONS } from './table-internal-preview-functions.ts';
import { TABLE_INTERNAL_WINDOW_FUNCTIONS } from './table-internal-window-functions.ts';
import { TABLE_INTERNAL_REGEX_FUNCTIONS } from './table-internal-regex-functions.ts';

export const TABLE_INTERNAL_FUNCTIONS: DefinedFunction[] = [
  ...TABLE_INTERNAL_SCALAR_FUNCTIONS,
  ...TABLE_INTERNAL_PERCENTILE_FUNCTIONS,
  ...TABLE_INTERNAL_OUTLINE_FUNCTIONS,
  ...TABLE_INTERNAL_UTILITY_FUNCTIONS,
  ...TABLE_INTERNAL_CONTEXT_FUNCTIONS,
  ...TABLE_INTERNAL_REPORT_FUNCTIONS,
  ...TABLE_INTERNAL_PREVIEW_FUNCTIONS,
  ...TABLE_INTERNAL_WINDOW_FUNCTIONS,
  ...TABLE_INTERNAL_REGEX_FUNCTIONS,
];

export { PreviewValue } from './table-internal-preview-functions.ts';
