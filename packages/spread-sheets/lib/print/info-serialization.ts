import { PaperSize } from './paper-size.ts';
import {
  PRINT_INFO_DEFAULTS,
  type PrintInfoPlain,
  type PrintMargins,
  type PageCustomHeaderFooterOptions,
} from './print-options.ts';

export function serializePrintInfo(
  paperSize: PaperSize,
  plain: PrintInfoPlain,
  touched: Set<string>,
  marginRaw: Partial<PrintMargins> | null,
  pageHeaderFooter: PageCustomHeaderFooterOptions | null,
  bound: boolean,
  range: {
    rowStart: number;
    rowEnd: number;
    columnStart: number;
    columnEnd: number;
  },
): Record<string, unknown> {
  const result: Record<string, unknown> = { paperSize: paperSize._toJSON() };
  // The plain record contains the named PrintInfo fields; Object.keys loses their key type.
  for (const key of Object.keys(plain) as (keyof PrintInfoPlain)[])
    if (touched.has(key)) result[key] = structuredClone(plain[key]);
  if (touched.has('margin') && marginRaw) {
    // The reference serialises the assigned object verbatim (a partial stays
    // partial) and omits it when it still deep-equals the default margins.
    const defaults = PRINT_INFO_DEFAULTS.margin;
    // The default object is built from exactly the keys of PrintMargins.
    const keys = Object.keys(defaults) as (keyof PrintMargins)[];
    const isDefault =
      Object.keys(marginRaw).length === keys.length &&
      keys.every((key) => marginRaw[key] === defaults[key]);
    if (!isDefault) result.margin = { ...marginRaw };
  }
  if (touched.has('pageHeaderFooter') && pageHeaderFooter)
    result.pageHeaderFooter = structuredClone(pageHeaderFooter);
  if (!bound)
    // Keep the literal range keys for indexing rather than widening them to string.
    for (const key of [
      'rowStart',
      'rowEnd',
      'columnStart',
      'columnEnd',
    ] as const)
      if (touched.has(key)) result[key] = range[key];
  return result;
}
