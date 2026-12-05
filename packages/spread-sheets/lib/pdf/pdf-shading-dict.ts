import { PdfDict, PdfName, pdfNumber, type PdfValue } from './pdf-writer.ts';

export function shadingDictionary(
  coords: number[],
  sorted: { offset: number; rgb: number[] }[],
): PdfDict {
  let fn: PdfValue;
  if (sorted.length <= 2) {
    fn = new PdfDict()
      .set('FunctionType', 2)
      .set('Domain', [0, 1])
      .set('C0', sorted[0]!.rgb)
      .set('C1', sorted[sorted.length - 1]!.rgb);
  } else {
    const functions: PdfValue[] = [];
    for (let i = 1; i < sorted.length; i++) {
      functions.push(
        new PdfDict()
          .set('FunctionType', 2)
          .set('Domain', [0, 1])
          .set('C0', sorted[i - 1]!.rgb)
          .set('C1', sorted[i]!.rgb),
      );
    }
    const encode: number[] = [];
    for (let i = 0; i < functions.length; i++) encode.push(0, 1);
    fn = new PdfDict()
      .set('FunctionType', 3)
      .set('Domain', [0, 1])
      .set('Functions', functions)
      .set(
        'Bounds',
        sorted.slice(1, -1).map((stop) => stop.offset),
      )
      .set('Encode', encode);
  }
  return new PdfDict()
    .set('ShadingType', 2)
    .set('ColorSpace', new PdfName('DeviceRGB'))
    .set(
      'Coords',
      coords.map((v) => pdfNumber(v)),
    )
    .set('Function', fn)
    .set('Extend', [true, true]);
}
