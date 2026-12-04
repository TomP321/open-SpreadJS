import type { FormattedData } from './formatter-data.ts';
import { renderMethods } from './formatter-render.ts';
import { parseMethods } from './formatter-parse.ts';
import { localizationMethods } from './formatter-localization.ts';
import { parseNumberMethods } from './formatter-parse-number.ts';
import { parseDateMethods } from './formatter-parse-date.ts';

declare module './formatter-general.ts' {
  interface GeneralFormatter {
    format(value: unknown, data?: FormattedData): string;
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
