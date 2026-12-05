import type { Worksheet } from '../worksheet.ts';
import type { PrintInfo } from './print-info.ts';
import type { PageModel } from './page-model.ts';
import type { paginateAxes } from './page-axes.ts';
import { GC } from '../generated/enums.ts';

const Print = GC.Spread.Sheets.Print;

export function appendPageModels(
  raw: PageModel[],
  sheet: Worksheet,
  sheetIndex: () => number,
  pi: PrintInfo,
  geometry: {
    paperW: number;
    paperH: number;
    area: PageModel['pageImageableArea'];
  },
  axes: ReturnType<typeof paginateAxes>,
): void {
  const { paperW, paperH, area } = geometry;
  const {
    rowSplit,
    colSplit,
    rowHeaderWidth,
    colHeaderHeight,
    repeatRowRange,
    repeatColRange,
    repeatRowSize,
    repeatColSize,
    scale,
  } = axes;
  const order = pi.pageOrder();
  const first = pi.firstPageNumber();
  const vCount = rowSplit.starts.length;
  const hCount = colSplit.starts.length;
  const combos: [number, number][] = [];
  // "Down, then over": walk the row pages of each column band first.
  if (order === Print.PrintPageOrder.overThenDown) {
    for (let r = 0; r < vCount; r++)
      for (let c = 0; c < hCount; c++) combos.push([r, c]);
  } else {
    for (let c = 0; c < hCount; c++)
      for (let r = 0; r < vCount; r++) combos.push([r, c]);
  }
  combos.forEach(([r, c], index) => {
    raw.push({
      sheetIndex: sheetIndex(),
      pageNumber: first > 0 ? first + index : index + 1,
      rowPageIndex: index,
      columnPageIndex: index,
      pageNumberInSheet: index + 1,
      rowPageIndexInSheet: r,
      columnPageIndexInSheet: c,
      rowPage: {
        headerSize: colHeaderHeight,
        contentSize: rowSplit.contentSizes[r] + repeatRowSize * scale,
        contentOffset: 0,
        itemStart: rowSplit.starts[r],
        itemEnd: rowSplit.ends[r],
        repeatItemStart: repeatRowRange ? repeatRowRange[0] : -1,
        repeatItemEnd: repeatRowRange ? repeatRowRange[1] : -1,
      },
      columnPage: {
        headerSize: rowHeaderWidth,
        contentSize: colSplit.contentSizes[c] + repeatColSize * scale,
        contentOffset: 0,
        itemStart: colSplit.starts[c],
        itemEnd: colSplit.ends[c],
        repeatItemStart: repeatColRange ? repeatColRange[0] : -1,
        repeatItemEnd: repeatColRange ? repeatColRange[1] : -1,
      },
      paperSize: { width: paperW, height: paperH },
      pageImageableArea: area,
      workbookName: sheet.parent?.name ?? '',
      worksheetName: sheet.name(),
      scale,
    });
  });
}
