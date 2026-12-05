/** `Accent 1 -25`, `Text 1`, ... — the theme colour references of pivot styles. */
const THEME_COLOR_TOKEN =
  /^(background\s+[12]|text\s+[12]|accent\s+[1-6]|followed\s+hyperlink|hyperlink)(?:\s+(-?\d+(?:\.\d+)?))?$/i;

/**
 * Resolves one pivot colour: literal colours pass through, theme tokens are
 * tinted/shaded the way the reference product does (HSL lightness scaling).
 */
export function resolveThemeColor(
  value: string,
  scheme?: { getColor(name: string): string },
): string {
  const text = String(value ?? '').trim();
  if (!scheme) return text;
  const match = THEME_COLOR_TOKEN.exec(text);
  if (!match) {
    const rgb = /^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i.exec(text);
    if (!rgb) return text;
    return `#${rgb
      .slice(1)
      .map((part) => Number(part).toString(16).padStart(2, '0'))
      .join('')}`;
  }
  const tint = Number(match[2] ?? 0) / 100;
  const base = scheme.getColor(match[1]!);
  if (!tint) return base;
  const rgb = hexToRgb(base);
  if (!rgb) return base;
  const [h, s, l] = rgbToHsl(rgb);
  const light = tint > 0 ? l + (1 - l) * tint : l * (1 + tint);
  return hslToHex([h, s, light]);
}

function hexToRgb(hex: string): [number, number, number] | undefined {
  const match = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!match) return undefined;
  const value = Number.parseInt(match[1]!, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function rgbToHsl([r, g, b]: [number, number, number]): [
  number,
  number,
  number,
] {
  const rn = r / 255,
    gn = g / 255,
    bn = b / 255;
  const max = Math.max(rn, gn, bn),
    min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h / 6, s, l];
}

function hslToHex([h, s, l]: [number, number, number]): string {
  const channel = (offset: number): string => {
    const k = (offset + h * 12) % 12;
    const a = s * Math.min(l, 1 - l);
    const value = l - a * Math.max(-1, Math.min(Math.min(k - 3, 9 - k), 1));
    return Math.round(Math.max(0, Math.min(255, value * 255)))
      .toString(16)
      .padStart(2, '0');
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`.toLowerCase();
}
