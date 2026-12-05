import { functionCatalog } from '@mescius/spread-sheets/dist/gc.spread.sheets.internals.js';
import { functionDisplayName, functionListSeparator } from './calc-language.ts';

/** Argument names of a function; optional ones are bracketed. */
export function functionParameters(name: string): string[] {
  return functionCatalog[name]?.parameters ?? ['value'];
}

/**
 * Rows the Function Arguments dialog shows for a function: one row per argument,
 * the repeating-argument ellipsis never being a row (trial probes): a function
 * with a repeating argument prints every other name WITHOUT its optional-value
 * brackets (AVERAGE -> `number1`, `number2`; AVERAGEIFS -> all five criteria
 * names), while a fixed-arity function keeps the brackets on its optional
 * arguments (RANK.AVG -> `number`, `ref`, `[order]`).
 */
export function functionArgumentRows(name: string): string[] {
  const parameters = functionParameters(name);
  const repeating = parameters.some((parameter) => parameter.trim() === '...');
  return parameters
    .map((parameter) =>
      repeating ? parameter.replace(/^\[|\]$/g, '').trim() : parameter.trim(),
    )
    .filter((parameter) => parameter.length > 0 && parameter !== '...');
}

/**
 * Signature line, for example `ABS(number)` or `ASS(numero)`: optional markers are
 * dropped; the name and separators follow the active calc language package.
 */
export function functionSignature(name: string): string {
  const parameters = functionParameters(name)
    .map((parameter) => parameter.replace(/^\[|\]$/g, ''))
    .filter((parameter) => parameter && parameter !== '...');
  return `${functionDisplayName(name)}(${parameters.join(functionListSeparator())})`;
}

/**
 * Preview line of the Function Arguments dialog: only the filled arguments are
 * shown, without the `=` the trial puts in front of every field. The name and
 * the separator follow the active calc language package (TASK 89).
 */
export function formulaFromArguments(
  name: string,
  args: (string | undefined)[],
): string {
  const values = args
    .map((value) =>
      String(value ?? '')
        .replace(/^=/, '')
        .trim(),
    )
    .filter((value) => value.length > 0);
  return `${functionDisplayName(name)}(${values.join(functionListSeparator())})`;
}
