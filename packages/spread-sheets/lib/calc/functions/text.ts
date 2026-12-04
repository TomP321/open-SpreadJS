/** Text functions. */
import { type DefinedFunction } from './common.ts';
import { TEXT_CONCAT_FUNCTIONS } from './text-concat.ts';
import { TEXT_SUBSTRING_FUNCTIONS } from './text-substrings.ts';
import { TEXT_EDIT_FUNCTIONS } from './text-edit.ts';
import { TEXT_FORMAT_FUNCTIONS } from './text-format.ts';
import { TEXT_CHARACTER_FUNCTIONS } from './text-characters.ts';
import { TEXT_DELIMITER_FUNCTIONS } from './text-delimiters.ts';
import { TEXT_ARRAY_CONVERSION_FUNCTIONS } from './text-array-conversion.ts';

export const TEXT_FUNCTIONS: DefinedFunction[] = [
  ...TEXT_CONCAT_FUNCTIONS,
  ...TEXT_SUBSTRING_FUNCTIONS,
  ...TEXT_EDIT_FUNCTIONS,
  ...TEXT_FORMAT_FUNCTIONS,
  ...TEXT_CHARACTER_FUNCTIONS,
  ...TEXT_DELIMITER_FUNCTIONS,
  ...TEXT_ARRAY_CONVERSION_FUNCTIONS,
];

export { textArg } from './text-arguments.ts';
export { scalarText } from './text-arguments.ts';
export { flattenText } from './text-arguments.ts';
export { parseDateText } from './text-date-parser.ts';
export { allEntries } from './common.ts';
export type { CalcError } from '../values.ts';
