import { PdfDict, PdfName, PdfRef, type PdfWriter } from './pdf-writer.ts';
import type { PendingStream } from './pdf-resource-types.ts';

export function reserveImageStreams(
  writer: PdfWriter,
  pending: PendingStream[],
  rgb: Uint8Array,
  alpha: Uint8Array | null,
  width: number,
  height: number,
): number {
  const object = writer.reserve();
  const dict = new PdfDict()
    .set('Type', new PdfName('XObject'))
    .set('Subtype', new PdfName('Image'))
    .set('Width', width)
    .set('Height', height)
    .set('ColorSpace', new PdfName('DeviceRGB'))
    .set('BitsPerComponent', 8);
  pending.push({ object, dict, data: rgb });
  if (alpha) {
    const smask = writer.reserve();
    pending.push({
      object: smask,
      dict: new PdfDict()
        .set('Type', new PdfName('XObject'))
        .set('Subtype', new PdfName('Image'))
        .set('Width', width)
        .set('Height', height)
        .set('ColorSpace', new PdfName('DeviceGray'))
        .set('BitsPerComponent', 8),
      data: alpha,
    });
    dict.set('SMask', new PdfRef(smask));
  }
  return object;
}
