import type { PrintInfo } from './print-info.ts';
import { paperSizePx } from './units.ts';
import { GC } from '../generated/enums.ts';

const Print = GC.Spread.Sheets.Print;

export function pageGeometry(pi: PrintInfo): {
  paperW: number;
  paperH: number;
  area: { x: number; y: number; width: number; height: number };
} {
  const paper = pi.paperSize();
  const landscape = pi.orientation() === Print.PrintPageOrientation.landscape;
  const paperW = paperSizePx(landscape ? paper.height() : paper.width());
  // Trial (TASK 117 MediaBox/preview probes): the page HEIGHT is quantized to
  // whole pixels (`Math.floor`), and the built-in A4 table loses one more
  // pixel — portrait 793.7008x1121px, landscape 1122.5197x792px — while the
  // width axis keeps the exact conversion. A4 letter/legal land on integers
  // already, so only the fractional metric kinds show the floor.
  const paperH =
    Math.floor(paperSizePx(landscape ? paper.width() : paper.height())) -
    (paper.kind() === Print.PaperKind.a4 ? 1 : 0);
  const margin = pi._marginEffective();
  const area = {
    x: paperSizePx(margin.left),
    y: paperSizePx(margin.top),
    width: Math.max(
      1,
      paperW - paperSizePx(margin.left) - paperSizePx(margin.right),
    ),
    height: Math.max(
      1,
      paperH - paperSizePx(margin.top) - paperSizePx(margin.bottom),
    ),
  };
  return { paperW, paperH, area };
}
