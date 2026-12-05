import type { PrintTargetContext, RectXYWH } from './target-context.ts';
import type { PageModel } from './page-model.ts';
import { expandHeaderFooter } from './header-footer.ts';
import { paperSizePx } from './units.ts';
import type { PageSectionOptions } from './print-option-types.ts';
import type { PrintInfo } from './print-info.ts';
import type { PageImageMap } from './print-images.ts';
import { cultureDateTimeText } from './culture-date-time.ts';

/** Paint the custom header/footer text and images into the margin bands. */
export function paintPageHeaderFooter(
  ctx: PrintTargetContext,
  pi: PrintInfo,
  page: PageModel,
  label: { pageNumber: number; pageCount: number },
  images: PageImageMap,
  area: RectXYWH,
  margin: {
    top: number;
    bottom: number;
    left: number;
    right: number;
    header: number;
    footer: number;
  },
): void {
  const options = pi.pageHeaderFooter();
  let scope =
    page.pageNumberInSheet === 1 && pi.differentFirstPage()
      ? options.first
      : undefined;
  if ((scope === null || scope === undefined) && pi.differentOddAndEvenPages())
    scope = label.pageNumber % 2 === 1 ? options.odd : options.even;
  scope ??= options.normal;
  if (!scope) return;
  const now = new Date();
  const context = {
    sheetName: page.worksheetName,
    workbookName: page.workbookName,
    pageNumber: label.pageNumber,
    pageCount: label.pageCount,
    date: cultureDateTimeText(now, 'shortDatePattern', 'MM/dd/yyyy'),
    time: cultureDateTimeText(now, 'shortTimePattern', 'HH:mm'),
  };
  const bands: [PageSectionOptions | undefined, number][] = [
    [scope.header, area.y - paperSizePx(margin.header)],
    [scope.footer, area.y + area.height + paperSizePx(margin.footer)],
  ];
  // Official probes `v2-official-mar-narrow.pdf` (top 0.25 < header 0.3: no
  // header/footer printed) vs `v2-official-mar-wide.pdf` (top 1 > header 0.5:
  // printed): the reference drops the bands exactly when the page margin is
  // smaller than the header/footer margin.
  const fits = [margin.top >= margin.header, margin.bottom >= margin.footer];
  ctx.fillStyle = '#000000';
  ctx.textBaseline = 'alphabetic';
  for (let b = 0; b < bands.length; b++) {
    const [section, bandY] = bands[b];
    if (!section || !fits[b]) continue;
    // The literal keys also form the corresponding image property names.
    for (const key of ['left', 'center', 'right'] as const) {
      const text = String(section[key] ?? '');
      const image = images[String(section[`${key}Image`] ?? '')];
      const segments = expandHeaderFooter(text, context);
      ctx.font = '11pt Calibri';
      const width = segments.reduce(
        (n, s) => n + ctx.measureText(s.text).width,
        0,
      );
      let anchor: number;
      if (key === 'left') anchor = area.x;
      else
        anchor =
          key === 'center'
            ? area.x + area.width / 2 - width / 2
            : area.x + area.width - width;
      if (image) ctx.drawImage(image, anchor, bandY - 2);
      if (segments.length) {
        // Footer baseline sits ABOVE its band line (probe: footer text box
        // top = printable bottom + footer margin − ~19 px; header + 10 px).
        const baseline = bandY + (b === 0 ? 10 : -4);
        let cursor = anchor;
        ctx.textAlign = 'left';
        for (const segment of segments) {
          ctx.font = `${segment.bold ? 'bold ' : ''}${segment.italic ? 'italic ' : ''}11pt Calibri`;
          ctx.fillText(segment.text, cursor, baseline);
          cursor += ctx.measureText(segment.text).width;
        }
      }
    }
  }
}
