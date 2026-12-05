import type { Worksheet } from '../worksheet.ts';
import { Events } from '../events.ts';

export function backgroundImage(
  sheet: Worksheet,
  src?: string | null,
  option?: {
    layout?: 'repeat' | 'none';
    paintOrder?: 'normal' | 'over-content';
  },
): string | null {
  if (src === undefined) return sheet._backgroundImage.src;
  if (src === null || src === '') sheet._backgroundImage = { src: null };
  else {
    const next: {
      src: string;
      layout?: 'repeat' | 'none';
      paintOrder?: 'normal' | 'over-content';
    } = { src: String(src) };
    if (option?.layout)
      next.layout = option.layout === 'repeat' ? 'repeat' : 'none';
    if (option?.paintOrder)
      next.paintOrder =
        option.paintOrder === 'over-content' ? 'over-content' : 'normal';
    sheet._backgroundImage = next;
  }
  sheet.invalidateLayout();
  // TASK 110 (trial): the Designer's Background group refreshes whenever the background is set
  // or cleared — including through a plain API call — so the change announces itself like the
  // other sheet-level settings do (see `visible` above).
  sheet._emit(Events.SheetChanged, {
    sheetName: sheet.sheetName,
    sheetIndex: sheet.parent?.getSheetIndex(sheet.sheetName) ?? -1,
    propertyName: 'backgroundImage',
    cancel: false,
  });
  return sheet._backgroundImage.src;
}

export function _backgroundImageJSON(
  sheet: Worksheet,
): Record<string, unknown> | undefined {
  const bg = sheet._backgroundImage;
  if (!bg.src) return undefined;
  const result: Record<string, unknown> = {};
  if (bg.layout) result.layout = bg.layout;
  if (bg.paintOrder) result.paintOrder = bg.paintOrder;
  result.src = bg.src;
  return result;
}

export function getBackgroundImageInfo(sheet: Worksheet): {
  backgroundImage: string | null;
  option: Record<string, unknown>;
} {
  return {
    backgroundImage: sheet._backgroundImage.src,
    option: {
      ...(sheet._backgroundImage.layout
        ? { layout: sheet._backgroundImage.layout }
        : {}),
      ...(sheet._backgroundImage.paintOrder
        ? { paintOrder: sheet._backgroundImage.paintOrder }
        : {}),
    },
  };
}
