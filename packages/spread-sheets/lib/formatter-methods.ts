import type { FormattedData } from './formatter-data.ts';
import { renderMethods } from './formatter-render.ts';
import { parseMethods } from './formatter-parse.ts';
import { localizationMethods } from './formatter-localization.ts';
import { parseNumberMethods } from './formatter-parse-number.ts';
import { parseDateMethods } from './formatter-parse-date.ts';

declare module './formatter-general.ts' {
  interface GeneralFormatter {
    /**
     * Formats a value without changing the source value.
     * @param value Cell value (dates use local civil time; numeric date values use spreadsheet serials).
     * @param data Optional output record for conditional colour and display tokens.
     * @returns Display text; null and undefined become empty strings.
     * @remarks Partial: unsupported patterns warn once and fall back to general display.
     */
    format(value: unknown, data?: FormattedData): string;
    /**
     * Reads input in the formatter's culture; blank input returns null and
     * unrecognised input remains text in General format.
     * @param input Text to convert.
     * @param fromSetText True for programmatic cell text assignment (less coercion of dates and booleans).
     */
    parse(input: string, fromSetText?: boolean): unknown;
  }
}

// Install extracted methods once, preserving their class descriptors and original order.
export function installFormatterMethods(prototype: object): void {
  for (const methods of [renderMethods, parseMethods, localizationMethods, parseNumberMethods, parseDateMethods]) {
    const descriptors = Object.getOwnPropertyDescriptors(methods);
    for (const descriptor of Object.values(descriptors)) descriptor.enumerable = false;
    Object.defineProperties(prototype, descriptors);
  }
}
