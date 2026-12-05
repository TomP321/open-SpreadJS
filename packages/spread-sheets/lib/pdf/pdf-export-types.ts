import type { PdfReport } from './pdf-resources.ts';

/** Metadata written into the PDF `/Info` dictionary. */
export interface SavePdfOptions {
  creator?: string;
  title?: string;
  author?: string;
  keywords?: string;
  subject?: string;
  /** Override the `D:` timestamps, for deterministic output in tests. */
  createdAt?: Date;
}

export interface PdfError {
  errorCode: number;
  errorMessage: string;
}

/**
 * Error codes handed to `savePDF`'s `errorCallback`. The official signature
 * documents the `{ errorCode, errorMessage }` shape but no enumeration of
 * values (the reference plugin is not part of the core package), so these
 * codes are ours and follow the validation the browser print path already does.
 * The const assertion preserves their numeric literal types and readonly properties.
 */
export const PdfErrorCode = {
  /** The selection produced no printable page (hidden sheet or empty range). */
  emptyDocument: 1,
  /** `sheetIndex` is not an integer inside the sheet collection. */
  invalidSheetIndex: 2,
  /** Unexpected failure while collecting or painting the pages. */
  exportFailed: 3,
} as const;

export class PdfExportError extends Error {
  constructor(
    readonly errorCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'PdfExportError';
  }
}

export interface PdfExportResult {
  bytes: Uint8Array;
  /** Number of PDF pages, equal to the number of print pages. */
  pages: number;
  report: PdfReport;
}
