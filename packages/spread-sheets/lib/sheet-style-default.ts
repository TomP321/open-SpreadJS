import { VIEW } from './sheet-style-area.ts';
import type { Worksheet } from './worksheet.ts';
import { Style } from './primitives.ts';

export function getDefaultStyle(sheet: Worksheet, area = VIEW): Style {
    const style = sheet.area(area).defaultStyle;
    for (const [key, value] of Object.entries({ hAlign: 3, vAlign: 0, imeMode: 1 }))
      if (style[key] === undefined)
        Object.defineProperty(style, key, {
          configurable: true,
          enumerable: false,
          get: () => value,
          set(next: unknown) {
            Object.defineProperty(this, key, {
              value: next,
              writable: true,
              enumerable: true,
              configurable: true,
            });
          },
        });
    return style;
}

export function setDefaultStyle(sheet: Worksheet, style: Style, area = VIEW): void {
    sheet.setStyle(-1, -1, style, area);
}
