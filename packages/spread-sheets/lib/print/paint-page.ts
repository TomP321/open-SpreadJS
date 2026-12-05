import type { Worksheet } from '../worksheet.ts';
import type { PageModel } from './page-model.ts';
import type { PrintTargetContext } from './target-context.ts';
import { CultureManager } from '../culture.ts';
import type { Style } from '../primitives.ts';
import type { PageImageMap } from './print-images.ts';
import { pdfGeneralNumber } from './pdf-general-number.ts';
import { scaleFont } from './text-layout.ts';
import { paintLayout } from './paint-layout.ts';
import { paintCellGrid } from './paint-cell-grid.ts';
import { paintOverflow } from './paint-overflow.ts';
import { paintHeaders } from './paint-headers.ts';
import {
  drawBackgroundImage,
  paintPictures,
  watermarkMatchesPage,
} from './paint-pictures.ts';
import { paintPageHeaderFooter } from './paint-header-footer.ts';

/** Paint one page of one sheet (paper-space CSS pixels, 96 dpi). */
export function paintPrintPage(
  ctx: PrintTargetContext,
  sheet: Worksheet,
  page: PageModel,
  images: PageImageMap,
  pageCount: number,
  opts?: { pdfGeneralNumbers?: boolean },
): void {
  const pi = sheet.printInfo();
  const area = page.pageImageableArea;
  const scale = page.scale;
  const margin = pi._marginEffective();
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, page.paperSize.width, page.paperSize.height);
  const bgInfo = sheet.getBackgroundImageInfo?.();
  const bgImage = bgInfo?.backgroundImage
    ? images[bgInfo.backgroundImage]
    : undefined;
  if (bgImage && bgInfo?.option && bgInfo.option.paintOrder !== 'over-content')
    drawBackgroundImage(ctx, bgImage, bgInfo.option, area);
  const layout = paintLayout(sheet, page, pi);
  // `General` number shortening (PDF export only, see `pdfGeneralNumber`).
  const decSep = String(
    CultureManager.getCultureInfo(CultureManager.culture())?.NumberFormat
      ?.numberDecimalSeparator ?? '.',
  );
  const cellFont = (style: Style): string => {
    let font = typeof style.font === 'string' && style.font ? style.font : '';
    if (!font) {
      const fonts = sheet._themeFonts?.() ?? ['Calibri', 'Calibri'];
      font = `11pt ${style.themeFont === 'Heading' ? fonts[0] : fonts[1]}`;
    }
    return scaleFont(font, scale);
  };
  const pdfText = (
    text: string,
    value: unknown,
    style: Style,
    availWidth: number,
  ): string =>
    opts?.pdfGeneralNumbers && typeof value === 'number'
      ? pdfGeneralNumber(
          value,
          text,
          style,
          availWidth,
          (t) => {
            ctx.font = cellFont(style);
            return ctx.measureText(t).width;
          },
          decSep,
        )
      : text;
  paintCellGrid(ctx, sheet, pi, scale, area, layout, pdfText);
  paintOverflow(ctx, sheet, scale, area, layout, cellFont, pdfText);
  paintHeaders(ctx, sheet, pi, page, scale, area, layout);
  paintPictures(ctx, sheet, scale, area, layout, images);
  if (bgImage && bgInfo?.option?.paintOrder === 'over-content')
    drawBackgroundImage(ctx, bgImage, bgInfo.option, area);
  paintPageHeaderFooter(
    ctx,
    pi,
    page,
    { pageNumber: page.pageNumber, pageCount },
    images,
    area,
    margin,
  );
  for (const item of pi.watermark()) {
    const image = images[item.imageSrc];
    if (!image || !watermarkMatchesPage(item.page, page.pageNumber)) continue;
    ctx.drawImage(
      image,
      area.x + item.x,
      area.y + item.y,
      item.width,
      item.height,
    );
  }
  ctx.restore();
}
