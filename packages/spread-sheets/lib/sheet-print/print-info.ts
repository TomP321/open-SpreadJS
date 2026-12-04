import type { Worksheet } from '../worksheet.ts';
import { PrintInfo } from '../print.ts';
import { invalidatePrintLines } from '../print-doc.ts';

/** Accepts a `PrintInfo` instance or (lenient, like the reference at runtime) a raw JSON object. */
export function printInfo(sheet: Worksheet, value?: PrintInfo | Record<string, unknown>): PrintInfo | Worksheet {
    if (sheet._printInfo === undefined) {
      sheet._printInfo = new PrintInfo(sheet);
      sheet._printInfo._onChange(() => {
        invalidatePrintLines(sheet);
        sheet.invalidateLayout();
      });
      if (sheet._printInfoJSON) {
        sheet._printInfo._fromJSON(sheet._printInfoJSON);
        sheet._printInfoJSON = undefined;
      }
    }
    if (value === undefined) return sheet._printInfo;
    const next = new PrintInfo(sheet);
    if (value instanceof PrintInfo) {
      value._copyTo(next);
      // A print area set on an unbound instance becomes sheet sheet's name.
      if (next._hasTouched('rowStart')) {
        sheet._setPrintAreaRange(
          Math.max(0, Math.min(next.rowStart() as number, next.rowEnd() as number)),
          Math.max(0, Math.min(next.columnStart() as number, next.columnEnd() as number)),
          Math.max(0, Math.max(next.rowStart() as number, next.rowEnd() as number)),
          Math.max(0, Math.max(next.columnStart() as number, next.columnEnd() as number)),
        );
      }
    } else next._fromJSON(value);
    next._onChange(() => {
      invalidatePrintLines(sheet);
      sheet.invalidateLayout();
    });
    sheet._printInfo = next;
    invalidatePrintLines(sheet);
    sheet.invalidateLayout();
    return sheet;
}
