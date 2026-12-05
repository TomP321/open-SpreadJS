/*
 * `Workbook.savePDF` (Task 16): vector PDF export of the print pages.
 *
 * The pages come from the same `collectPrintPages` pagination the browser print
 * path uses and every page is painted by the same `paintPrintPage` code; the
 * only difference is the target, a `PdfCanvasContext` instead of a real 2D
 * canvas, so the PDF is the print preview in vector form.
 */
import type { Workbook } from '../workbook.ts';
import type { PdfReport } from './pdf-resources.ts';
import {
  PdfExportError,
  PdfErrorCode,
  type PdfError,
  type SavePdfOptions,
} from './pdf-export-types.ts';
import { exportWorkbookPdf } from './pdf-export-document.ts';

export {
  PdfExportError,
  PdfErrorCode,
  type SavePdfOptions,
  type PdfError,
  type PdfExportResult,
} from './pdf-export-types.ts';
export {
  exportWorkbookPdf,
  resolvePdfSheetIndexes,
} from './pdf-export-document.ts';

/**
 * Summarise the approximations of an export for the developer console. Never
 * throws and never blocks: unsupported drawing calls are counted, not fatal,
 * because a partial PDF is more useful than none.
 */
export function warnPdfReport(report: PdfReport, pages: number): void {
  const counts = Object.entries(report.counts).filter(([, value]) => value > 0);
  if (!counts.length && !report.missingChars.size) return;
  const parts = counts.map(([key, value]) => `${key} x${value}`);
  if (report.missingChars.size)
    parts.push(
      `${report.missingChars.size} non-WinAnsi character(s) drawn as "?"`,
    );
  console.warn(
    `Sheetsmith savePDF: approximated ${parts.join(', ')} on ${pages} page(s).`,
  );
}

/** Public `Workbook.savePDF` implementation: reports through callbacks only. */
export function saveWorkbookPdf(
  workbook: Workbook,
  successCallback?: (blob: Blob) => void,
  errorCallback?: (error: PdfError) => void,
  options?: SavePdfOptions,
  sheetIndex?: number,
): void {
  void exportWorkbookPdf(workbook, options ?? {}, sheetIndex).then(
    (result) => {
      warnPdfReport(result.report, result.pages);
      // Runtimes without a `Blob` constructor still receive the raw bytes.
      // The PDF writer creates an ArrayBuffer-backed Uint8Array; the public result type also permits other buffers.
      const payload: Blob | Uint8Array =
        typeof Blob === 'function'
          ? new Blob([result.bytes as Uint8Array<ArrayBuffer>], {
              type: 'application/pdf',
            })
          : result.bytes;
      try {
        // Preserve the public Blob callback contract and the existing raw-byte fallback in hosts without Blob.
        successCallback?.(payload as Blob);
      } catch (error) {
        console.warn(
          `Sheetsmith savePDF: successCallback threw: ${String(error)}`,
        );
      }
    },
    (error: unknown) => {
      const code =
        error instanceof PdfExportError
          ? error.errorCode
          : PdfErrorCode.exportFailed;
      const message = error instanceof Error ? error.message : String(error);
      if (typeof errorCallback === 'function') {
        try {
          errorCallback({ errorCode: code, errorMessage: message });
        } catch (callbackError) {
          console.warn(
            `Sheetsmith savePDF: errorCallback threw: ${String(callbackError)}`,
          );
        }
      } else {
        console.warn(
          `Sheetsmith savePDF failed (errorCode ${code}): ${message}`,
        );
      }
    },
  );
}
