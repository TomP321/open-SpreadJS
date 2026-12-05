import type { JsonRecord } from './types.ts';

export function colorText(colorObj: JsonRecord): string {
  if (colorObj.srgbClr) {
    const channels: number[] = colorObj.srgbClr.val;
    return `rgb(${channels.join(',')})`;
  }
  const part =
    [
      'background 1',
      'text 1',
      'background 2',
      'text 2',
      'accent 1',
      'accent 2',
      'accent 3',
      'accent 4',
      'accent 5',
      'accent 6',
      'hyperlink',
      'followed hyperlink',
    ][Number(colorObj.schemeClr?.val ?? 1)] ?? 'text 1';
  const mod = (colorObj.schemeClr?.lumMod?.[0] ?? 100000) / 1000;
  const off = (colorObj.schemeClr?.lumOff?.[0] ?? 0) / 1000;
  const tint = off > 0 ? off : -(100 - mod);
  return `${part} ${tint}`;
}

export function colorObject(value: unknown): JsonRecord {
  const text = String(value ?? '');
  const accent = /^accent ([1-6])(?: ([+-]?\d+(?:\.\d+)?))?$/i.exec(text);
  if (accent) {
    const tint = accent[2] === undefined ? 0 : Number(accent[2]);
    const obj: JsonRecord = { schemeClr: { val: 3 + Number(accent[1]) } };
    if (tint > 0) {
      obj.schemeClr.lumMod = [(100 - tint) * 1000];
      obj.schemeClr.lumOff = [tint * 1000];
    } else if (tint < 0) obj.schemeClr.lumMod = [(100 + tint) * 1000];
    return obj;
  }
  const rgb = /^rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)$/i.exec(text);
  if (rgb)
    return {
      srgbClr: { val: [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] },
    };
  const hex = /^#([0-9a-f]{6})$/i.exec(text);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return { srgbClr: { val: [(n >> 16) & 255, (n >> 8) & 255, n & 255] } };
  }
  const named: Record<string, string> = {
    red: '#ff0000',
    green: '#008000',
    blue: '#0000ff',
    white: '#ffffff',
    black: '#000000',
    yellow: '#ffff00',
    orange: '#ffa500',
    gray: '#808080',
    grey: '#808080',
  };
  if (named[text.toLowerCase()]) return colorObject(named[text.toLowerCase()]);
  return { srgbClr: { val: [0, 0, 0] } };
}
