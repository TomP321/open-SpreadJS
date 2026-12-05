import { GeneralFormatter } from './formatter-general.ts';
import { FormatterBase } from './formatter-base.ts';
import type { FormattedData } from './formatter-data.ts';

/**
 * Formats a cell value with the cell's formatter: a general formatter, an
 * application formatter built on `FormatterBase`, or the format string stored on
 * the style. A `FormatterBase` subclass answers whatever its `format` override
 * answers, exactly like the trial: assigning a custom formatter to a cell makes
 * `getText` and the rendered text go through that object.
 */
export function applyFormatter(
  formatter: unknown,
  value: unknown,
  data?: FormattedData,
): string {
  if (formatter instanceof GeneralFormatter)
    return formatter.format(value, data);
  if (formatter instanceof FormatterBase)
    return String(formatter.format(value, data ?? {}) ?? '');
  return new GeneralFormatter(
    typeof formatter === 'string' ? formatter : 'General',
  ).format(value, data);
}
/** Reads edited text back with the cell's formatter. */
export function parseWithFormatter(
  formatter: unknown,
  text: string,
  fromSetText = false,
): unknown {
  if (formatter instanceof GeneralFormatter)
    return formatter.parse(text, fromSetText);
  if (formatter instanceof FormatterBase) return formatter.parse(text);
  return new GeneralFormatter(
    typeof formatter === 'string' ? formatter : 'General',
  ).parse(text, fromSetText);
}
