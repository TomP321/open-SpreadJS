import { PdfDict, PdfTextString, pdfDate } from './pdf-writer.ts';
import type { SavePdfOptions } from './pdf-export-types.ts';
import type { PdfReport } from './pdf-resources.ts';

export function infoDictionary(
  options: SavePdfOptions,
  created: Date,
  report: PdfReport,
): PdfDict {
  const dict = new PdfDict();
  // `/Info` strings are written in PDFDocEncoding-compatible WinAnsi too; a
  // character outside it is replaced by `?` and recorded like page text.
  const missing: number[] = [];
  const add = (key: string, value: string | undefined): void => {
    if (value === undefined || value === '') return;
    dict.set(key, new PdfTextString(value, missing));
  };
  add('Title', options.title);
  add('Author', options.author);
  add('Subject', options.subject);
  add('Keywords', options.keywords);
  add('Creator', options.creator ?? 'Sheetsmith');
  add('Producer', 'Sheetsmith PDF writer');
  const stamp = pdfDate(created);
  dict.set('CreationDate', new PdfTextString(stamp));
  dict.set('ModDate', new PdfTextString(stamp));
  for (const code of missing) report.missingChars.add(code);
  return dict;
}
