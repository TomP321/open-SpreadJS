/** Accumulates the non-WinAnsi characters and unsupported calls of a document. */
export interface PdfReport {
  /** Operation name -> number of times it was skipped or approximated. */
  counts: Record<string, number>;
  /** Distinct Unicode code points WinAnsi cannot encode (drawn as `?`). */
  missingChars: Set<number>;
}

export function createPdfReport(): PdfReport {
  return { counts: {}, missingChars: new Set<number>() };
}
