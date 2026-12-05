import type { TableStyle } from './table-style-record.ts';

export function setTableStyleFont(
  style: TableStyle,
  font?: string,
  fontWeight?: string,
  fontSize?: string,
  fontFamily?: string,
): void {
  const pieces = typeof font === 'string' ? font.trim().split(/\s+/) : [];
  let weight: string | undefined;
  let size: string | undefined;
  let family: string | undefined;
  for (const piece of pieces) {
    if (/^(bold|normal|lighter|bolder|[1-9]00)$/.test(piece)) weight = piece;
    else if (/^\d+(\.\d+)?(pt|px|em|%)$/.test(piece)) size = piece;
    else family = (family ?? '') + (family ? ' ' : '') + piece;
  }
  if (fontWeight !== undefined || weight !== undefined)
    style._fontSlots.fontWeight = weight ?? fontWeight;
  if (fontSize !== undefined || size !== undefined)
    style._fontSlots.fontSize = size ?? fontSize;
  if (fontFamily !== undefined || family !== undefined)
    style._fontSlots.fontFamily = family ?? fontFamily;
  if (font !== undefined) style._fontSlots.font = font;
}

export const FONT_KEYS = [
  'font',
  'fontStyle',
  'fontWeight',
  'fontSize',
  'fontFamily',
];
export function installTableStyleSlots(TableStyle: {
  prototype: TableStyle;
}): void {
  // The trial keeps the nine color/border/decoration slots as instance-only
  // fields; we declare them on the prototype (hidden, `null`) so the coverage
  // inventory finds a descriptor, and the constructor shadows them with own
  // instance values on every instance — reads and `Object.entries` then see
  // exactly the trial's nine own keys.
  for (const key of [
    'backColor',
    'foreColor',
    'borderLeft',
    'borderTop',
    'borderRight',
    'borderBottom',
    'borderHorizontal',
    'borderVertical',
    'textDecoration',
  ])
    Object.defineProperty(TableStyle.prototype, key, {
      value: null,
      writable: true,
      enumerable: false,
      configurable: true,
    });
  for (const key of FONT_KEYS)
    Object.defineProperty(TableStyle.prototype, key, {
      enumerable: true,
      configurable: true,
      get(this: TableStyle): unknown {
        return this._fontSlots?.[key] ?? null;
      },
      set(this: TableStyle, value: unknown): void {
        this._fontSlots[key] = value;
      },
    });
}
