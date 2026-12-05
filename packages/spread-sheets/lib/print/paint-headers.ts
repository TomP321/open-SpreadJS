import type { Worksheet } from '../worksheet.ts';
import type { PrintInfo } from './print-info.ts';
import type { PageModel } from './page-model.ts';
import type { PrintTargetContext, RectXYWH } from './target-context.ts';
import type { paintLayout } from './paint-layout.ts';
import { colLetters } from './column-letters.ts';
import { GC } from '../generated/enums.ts';

const Print = GC.Spread.Sheets.Print;

export function paintHeaders(
  ctx: PrintTargetContext,
  sheet: Worksheet,
  pi: PrintInfo,
  page: PageModel,
  scale: number,
  area: RectXYWH,
  layout: ReturnType<typeof paintLayout>,
): void {
  const { rows, columns, offsetX, offsetY } = layout;
  // Row/column headers. The trial prints them with the same 11pt default font
  // as cells (TASK 117 probe: `Tf 11.000025` = 14.6667px on a letter page).
  const showRowHeader = resolvePrint(
    pi.showRowHeader(),
    sheet.options.rowHeaderVisible !== false,
    page,
  );
  const showColHeader = resolvePrint(
    pi.showColumnHeader(),
    sheet.options.colHeaderVisible !== false,
    page,
  );
  ctx.font = `${Math.max(6, 14.666666666666666 * scale)}px Calibri`;
  ctx.fillStyle = '#444444';
  if (showColHeader && rows.length) {
    // Centred in the header band inside the area (official: the 11pt line box
    // fills the 15pt band exactly, i.e. vertically centred).
    const bandTop = area.y + offsetY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const col of columns)
      ctx.fillText(
        colLetters(col.index),
        col.x + col.width / 2,
        (bandTop + rows[0].y) / 2,
      );
  }
  if (showRowHeader && columns.length) {
    // Official: row numbers are horizontally CENTRED in the row-header band.
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const bandCenter =
      area.x + offsetX + (page.columnPage.headerSize * scale) / 2;
    for (const row of rows)
      ctx.fillText(String(row.index + 1), bandCenter, row.y + row.height / 2);
  }
}

function resolvePrint(
  value: number,
  optionVisible: boolean,
  page: PageModel,
): boolean {
  switch (Number(value)) {
    case Print.PrintVisibilityType.hide:
      return false;
    case Print.PrintVisibilityType.show:
      return true;
    case Print.PrintVisibilityType.showOnce:
      return page.pageNumberInSheet === 1;
    default:
      return optionVisible;
  }
}
