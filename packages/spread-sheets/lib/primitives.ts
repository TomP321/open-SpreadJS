import { Range } from './primitive-range.ts';
import { LineBorder } from './primitive-border.ts';

export { clone } from './primitive-clone.ts';
export { Range } from './primitive-range.ts';
export { Point, Rect } from './primitive-geometry.ts';
export { LineBorder } from './primitive-border.ts';
export { styleProperties } from './style-properties.ts';
export type { StyleProperty } from './style-properties.ts';
export { quoteFontFamily } from './style-font-family.ts';
export type { FontParts } from './style-font-types.ts';
export { parseFontParts } from './style-font-parse.ts';
export { composeFontParts, composeFont } from './style-font-compose.ts';
export { recomposeFont, getFont } from './style-font-state.ts';
export { DEFAULT_CANVAS_FONT, canvasFont } from './style-canvas-font.ts';
export { Style } from './primitive-style.ts';
export { NameInfo } from './primitive-name-info.ts';

for (const [constructor, fields] of [
  [Range, ['row', 'col', 'rowCount', 'colCount']],
  [LineBorder, ['color', 'style']],
] as const) {
  for (const name of fields)
    Object.defineProperty(constructor.prototype, name, {
      value: undefined,
      writable: true,
      configurable: true,
    });
}
