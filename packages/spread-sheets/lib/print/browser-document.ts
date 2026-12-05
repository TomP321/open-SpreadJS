import type { Workbook } from '../workbook.ts';
import { collectPrintPages } from './print-pages.ts';
import { collectPrintImages, loadPrintImages } from './print-images.ts';
import { paintPrintPage } from './paint-page.ts';

let activePrintFrame: HTMLIFrameElement | null = null;

/**
 * Build the print document and call the browser print dialog. Resolves with
 * the number of printed pages; failures inside `window.print()` (unsupported
 * in headless browsers) are swallowed like the reference component's fire and
 * forget behaviour.
 */
export async function printWorkbookAsync(
  workbook: Workbook,
  sheetIndex?: number,
): Promise<number> {
  const indexes =
    sheetIndex === undefined || sheetIndex === null
      ? workbook.sheets
          .map((_, i) => i)
          .filter((i) => workbook.getSheet(i).visible() !== 0)
      : [sheetIndex];
  const runs = collectPrintPages(workbook, indexes);
  const total = runs.reduce((n, run) => n + run.pages.length, 0);
  const sources = [
    ...new Set(runs.flatMap((run) => collectPrintImages(run.sheet))),
  ];
  const images = await loadPrintImages(sources);
  if (typeof document === 'undefined') return total;
  const host = workbook.el;
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new Event('beforeprint'));
    } catch {
      /* ignore */
    }
  }
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  Object.assign(frame.style, {
    position: 'fixed',
    right: '0',
    bottom: '0',
    width: '4px',
    height: '4px',
    border: '0',
    visibility: 'hidden',
  });
  (host ?? document.body).appendChild(frame);
  activePrintFrame?.remove();
  activePrintFrame = frame;
  const doc = frame.contentDocument!;
  doc.open();
  doc.write(
    '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' +
      'body{margin:0} .gc-printPage{page-break-after: always;position:relative;overflow:hidden}' +
      '.grayscale{filter: grayscale(100%)} canvas{display:block}' +
      '</style></head><body></body></html>',
  );
  doc.close();
  for (const run of runs) {
    const pi = run.sheet.printInfo();
    const quality = Math.max(
      1,
      Math.min(4, Math.round(Number(pi.qualityFactor()) || 2)),
    );
    run.pages.forEach((page) => {
      const wrapper = doc.createElement('div');
      wrapper.className =
        'gc-printPage' + (pi.blackAndWhite() ? ' grayscale' : '');
      wrapper.style.width = `${page.paperSize.width}px`;
      wrapper.style.height = `${page.paperSize.height}px`;
      const canvas = doc.createElement('canvas');
      canvas.width = Math.round(page.paperSize.width * quality);
      canvas.height = Math.round(page.paperSize.height * quality);
      canvas.style.width = `${page.paperSize.width}px`;
      canvas.style.height = `${page.paperSize.height}px`;
      let ctx: CanvasRenderingContext2D | null = canvas.getContext('2d');
      if (!ctx) {
        // jsdom (test) canvases have no 2d context: paint through a detached
        // canvas from the main document so the print pipeline still runs.
        const detached = document.createElement('canvas');
        detached.width = canvas.width;
        detached.height = canvas.height;
        ctx = detached.getContext('2d');
      }
      if (!ctx) throw new Error('No 2d context available for printing');
      ctx.scale(quality, quality);
      paintPrintPage(ctx, run.sheet, page, images, run.pages.length);
      wrapper.appendChild(canvas);
      doc.body.appendChild(wrapper);
    });
  }
  const contentWindow = frame.contentWindow;
  try {
    contentWindow?.focus?.();
    contentWindow?.print?.();
  } catch {
    /* headless environments may not implement print() */
  }
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new Event('afterprint'));
    } catch {
      /* ignore */
    }
  }
  return total;
}

/** Synchronous entry point used by `Workbook.print()`. */
export function printWorkbook(workbook: Workbook, sheetIndex?: number): void {
  const valid =
    sheetIndex === undefined ||
    (typeof sheetIndex === 'number' &&
      Number.isInteger(sheetIndex) &&
      sheetIndex >= 0 &&
      sheetIndex < workbook.getSheetCount());
  if (!valid) throw new Error('Invalid  sheet index.');
  void printWorkbookAsync(workbook, sheetIndex);
}
