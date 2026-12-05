import type { Worksheet } from '../worksheet.ts';
import type { PrintInfo } from './print-info.ts';
import type { PageModel } from './page-model.ts';
import { GC } from '../generated/enums.ts';

const Print = GC.Spread.Sheets.Print;

export function paintLayout(sheet: Worksheet, page: PageModel, pi: PrintInfo) {
  const area = page.pageImageableArea;
  const scale = page.scale;
  // Centering within the printable area.
  const centering = Number(pi.centering());
  let offsetX = 0,
    offsetY = 0;
  if (
    centering === Print.PrintCentering.horizontal ||
    centering === Print.PrintCentering.both
  )
    offsetX = Math.max(
      0,
      (area.width - page.columnPage.contentSize - page.columnPage.headerSize) /
        2,
    );
  if (
    centering === Print.PrintCentering.vertical ||
    centering === Print.PrintCentering.both
  )
    offsetY = Math.max(
      0,
      (area.height - page.rowPage.contentSize - page.rowPage.headerSize) / 2,
    );
  const rowLayout = sheet._rowLayout();
  const colLayout = sheet._columnLayout();
  // Official (TASK 117 probe `v2-official-inv.pdf` word boxes): the row-header
  // band (left) and column-header band (top) sit INSIDE the printable area,
  // and the first data row/column starts behind them.
  const columns: { index: number; x: number; width: number }[] = [];
  let x = area.x + offsetX + page.columnPage.headerSize * scale;
  const pushColumn = (index: number): void => {
    if (
      index < 0 ||
      !colLayout.isVisible(index) ||
      columns.some((c) => c.index === index)
    )
      return;
    const width = colLayout.getSize(index) * scale;
    columns.push({ index, x, width });
    x += width;
  };
  if (page.columnPage.repeatItemStart >= 0)
    for (
      let c = page.columnPage.repeatItemStart;
      c <= page.columnPage.repeatItemEnd;
      c++
    )
      pushColumn(c);
  for (let c = page.columnPage.itemStart; c <= page.columnPage.itemEnd; c++)
    pushColumn(c);
  const rows: { index: number; y: number; height: number }[] = [];
  let y = area.y + offsetY + page.rowPage.headerSize * scale;
  const pushRow = (index: number): void => {
    if (
      index < 0 ||
      !rowLayout.isVisible(index) ||
      rows.some((r) => r.index === index)
    )
      return;
    const height = rowLayout.getSize(index) * scale;
    rows.push({ index, y, height });
    y += height;
  };
  if (page.rowPage.repeatItemStart >= 0)
    for (
      let r = page.rowPage.repeatItemStart;
      r <= page.rowPage.repeatItemEnd;
      r++
    )
      pushRow(r);
  for (let r = page.rowPage.itemStart; r <= page.rowPage.itemEnd; r++)
    pushRow(r);
  const contentRight = x,
    contentBottom = y;
  return {
    offsetX,
    offsetY,
    rows,
    columns,
    rowLayout,
    colLayout,
    contentRight,
    contentBottom,
  };
}
