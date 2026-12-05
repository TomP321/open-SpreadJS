import type { Workbook } from '../workbook.ts';
import {
  collectPrintImages,
  collectPrintPages,
  loadPrintImages,
  paintPrintPage,
} from '../print-doc.ts';
import {
  PdfCanvasContext,
  PdfResourcePool,
  createPdfReport,
  PX_TO_PT,
} from './pdf-context.ts';
import {
  PdfArray,
  PdfDict,
  PdfName,
  PdfRef,
  PdfWriter,
  pdfDocumentId,
} from './pdf-writer.ts';

import {
  PdfExportError,
  PdfErrorCode,
  type PdfExportResult,
  type SavePdfOptions,
} from './pdf-export-types.ts';
import { infoDictionary } from './pdf-export-metadata.ts';

/** Sheet indices `savePDF` exports: every visible sheet, or the given index. */
export function resolvePdfSheetIndexes(
  workbook: Workbook,
  sheetIndex?: number,
): number[] {
  if (sheetIndex === undefined || sheetIndex === null) {
    return workbook.sheets
      .map((_, index) => index)
      .filter((index) => workbook.getSheet(index).visible() !== 0);
  }
  if (
    !Number.isInteger(sheetIndex) ||
    sheetIndex < 0 ||
    sheetIndex >= workbook.getSheetCount()
  ) {
    throw new PdfExportError(
      PdfErrorCode.invalidSheetIndex,
      'Invalid  sheet index.',
    );
  }
  return [sheetIndex];
}

/** Build the PDF of the workbook's print pages. */
export async function exportWorkbookPdf(
  workbook: Workbook,
  options: SavePdfOptions = {},
  sheetIndex?: number,
): Promise<PdfExportResult> {
  const indexes = resolvePdfSheetIndexes(workbook, sheetIndex);
  const runs = collectPrintPages(workbook, indexes);
  // Reference (TASK 117 probe m): an empty print target does NOT raise
  // `emptyDocument`; it exports a valid PDF with zero pages (`/Count 0`).
  const sources = [
    ...new Set(runs.flatMap((run) => collectPrintImages(run.sheet))),
  ];
  const images = await loadPrintImages(sources);
  const writer = new PdfWriter();
  const pool = new PdfResourcePool(writer);
  const report = createPdfReport();
  const contexts: PdfCanvasContext[] = [];
  const pageDicts: PdfDict[] = [];
  for (const run of runs) {
    const sheet = run.sheet;
    for (const page of run.pages) {
      const context = new PdfCanvasContext({
        width: page.paperSize.width,
        height: page.paperSize.height,
        pool,
        report,
      });
      paintPrintPage(context, sheet, page, images, run.pages.length, {
        pdfGeneralNumbers: true,
      });
      contexts.push(context);
      pageDicts.push(
        new PdfDict()
          .set('Type', new PdfName('Page'))
          .set('MediaBox', [
            0,
            0,
            page.paperSize.width * PX_TO_PT,
            page.paperSize.height * PX_TO_PT,
          ])
          .set('Contents', new PdfRef(context.contentObject)),
      );
    }
  }
  for (const context of contexts) await context.finish();
  await pool.flush();

  const pagesObject = writer.reserve();
  const kids: PdfRef[] = [];
  for (const page of pageDicts) {
    page.set('Parent', new PdfRef(pagesObject));
    kids.push(new PdfRef(writer.addObject(page)));
  }
  writer.setObject(
    pagesObject,
    new PdfDict()
      .set('Type', new PdfName('Pages'))
      .set('Kids', new PdfArray(kids))
      .set('Count', pageDicts.length),
  );
  const resources = new PdfRef(writer.addObject(pool.resources()));
  for (const page of pageDicts) page.set('Resources', resources);
  const root = new PdfDict()
    .set('Type', new PdfName('Catalog'))
    .set('Pages', new PdfRef(pagesObject));
  const bytes = writer.build(
    root,
    infoDictionary(options, options.createdAt ?? new Date(), report),
    pdfDocumentId(`${pageDicts.length}:${String(options.title ?? '')}`),
  );
  return { bytes, pages: pageDicts.length, report };
}
