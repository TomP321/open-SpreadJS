import type { DesignerApi } from '../designer-api.ts';
import { printInfoOf } from '../core-internals.ts';

export function readPrintSettings(designer: DesignerApi) {
  const sheet = designer.getWorkbook().getActiveSheet();
  const pi = printInfoOf(sheet);
  // GC.Spread.Sheets.Print.PrintPageOrientation: portrait = 1, landscape = 2.
  const PO = designer.gc.Spread.Sheets.Print.PrintPageOrientation;
  const orientationLabel =
    Number(pi.orientation()) === Number(PO.landscape)
      ? 'landscape'
      : 'portrait';
  const paperKind = pi.paperSize().kind();
  const scaling =
    pi.fitPagesWide() > 0 || pi.fitPagesTall() > 0 ? 'fit' : 'none';
  return { pi, PO, orientationLabel, paperKind, scaling };
}
