import { PdfDict, PdfName } from './pdf-writer.ts';

export function baseFontDictionary(baseName: string): PdfDict {
  return new PdfDict()
    .set('Type', new PdfName('Font'))
    .set('Subtype', new PdfName('Type1'))
    .set('BaseFont', new PdfName(baseName))
    .set('Encoding', new PdfName('WinAnsiEncoding'));
}

export function opacityDictionary(rounded: number): PdfDict {
  return new PdfDict()
    .set('Type', new PdfName('ExtGState'))
    .set('ca', rounded)
    .set('CA', rounded);
}
