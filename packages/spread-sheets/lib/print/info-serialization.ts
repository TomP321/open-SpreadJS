import { PaperSize } from './paper-size.ts';
import { PRINT_INFO_DEFAULTS, type PrintInfoPlain, type PrintMargins, type PageCustomHeaderFooterOptions } from './print-options.ts';

export function serializePrintInfo(paperSize: PaperSize, plain: PrintInfoPlain, touched: Set<string>, marginRaw: Partial<PrintMargins> | null, pageHeaderFooter: PageCustomHeaderFooterOptions | null, bound: boolean, range: { rowStart: number; rowEnd: number; columnStart: number; columnEnd: number }): Record<string, unknown> {
  const result: Record<string, unknown> = { paperSize: paperSize._toJSON() };
  for (const key of Object.keys(plain) as (keyof PrintInfoPlain)[])
    if (touched.has(key)) result[key] = structuredClone(plain[key]);
  if (touched.has('margin') && marginRaw) {
    // The reference serialises the assigned object verbatim (a partial stays
    // partial) and omits it when it still deep-equals the default margins.
    const d = PRINT_INFO_DEFAULTS.margin;
    const m = marginRaw as PrintMargins;
    const keys = Object.keys(d) as (keyof PrintMargins)[];
    const isDefault = Object.keys(m).length === keys.length && keys.every((k) => m[k] === d[k]);
    if (!isDefault) result.margin = { ...m };
  }
  if (touched.has('pageHeaderFooter') && pageHeaderFooter) result.pageHeaderFooter = structuredClone(pageHeaderFooter);
  if (!bound)
    for (const key of ['rowStart', 'rowEnd', 'columnStart', 'columnEnd'] as const)
      if (touched.has(key)) result[key] = range[key];
  return result;
}
