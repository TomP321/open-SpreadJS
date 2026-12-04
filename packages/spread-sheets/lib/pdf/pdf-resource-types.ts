import type { PdfDict, PdfRef } from './pdf-writer.ts';

export interface PendingStream {
  object: number;
  dict: PdfDict;
  data: Uint8Array;
}

export interface NamedRef {
  name: string;
  ref: PdfRef;
}
