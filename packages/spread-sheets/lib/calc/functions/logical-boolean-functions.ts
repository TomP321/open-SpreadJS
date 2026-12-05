import { define, allEntries, type DefinedFunction } from './common.ts';
import { truthy, scalarOf } from './logical-scalar.ts';
import { isError, error, ErrorCode } from '../values.ts';

export const LOGICAL_BOOLEAN_FUNCTIONS: DefinedFunction[] = [
  define('AND', 1, 255, (args, ctx) => {
    let result = true;
    let sawValue = false;
    for (const entry of allEntries(args, ctx)) {
      if (entry.value === null) continue;
      if (
        typeof entry.value === 'string' &&
        !/^(TRUE|FALSE)$/i.test(entry.value)
      )
        continue; // TASK 124: measured trial ignores plain text in AND/OR/XOR
      sawValue = true;
      const converted = truthy(entry.value);
      if (isError(converted)) return converted;
      if (!converted) result = false;
    }
    if (!sawValue) return error(ErrorCode.value);
    return result;
  }),
  define('OR', 1, 255, (args, ctx) => {
    let result = false;
    let sawValue = false;
    for (const entry of allEntries(args, ctx)) {
      if (entry.value === null) continue;
      if (
        typeof entry.value === 'string' &&
        !/^(TRUE|FALSE)$/i.test(entry.value)
      )
        continue;
      sawValue = true;
      const converted = truthy(entry.value);
      if (isError(converted)) return converted;
      if (converted) result = true;
    }
    if (!sawValue) return error(ErrorCode.value);
    return result;
  }),
  define('XOR', 1, 255, (args, ctx) => {
    let result = false;
    let sawValue = false;
    for (const entry of allEntries(args, ctx)) {
      if (entry.value === null) continue;
      if (
        typeof entry.value === 'string' &&
        !/^(TRUE|FALSE)$/i.test(entry.value)
      )
        continue;
      sawValue = true;
      const converted = truthy(entry.value);
      if (isError(converted)) return converted;
      if (converted) result = !result;
    }
    if (!sawValue) return error(ErrorCode.value);
    return result;
  }),
  define('NOT', 1, 1, (args, ctx) => {
    const value = truthy(scalarOf(ctx, args.value(0)));
    if (isError(value)) return value;
    return !value;
  }),
  define('TRUE', 0, 0, () => true),
  define('FALSE', 0, 0, () => false),
];
