/** Parsed CSS `font` shorthand: `[[italic] [bold]] <size><unit> <family>`. */
export interface CssFont {
  /** False when the string is not a valid shorthand (a browser keeps the old font). */
  readonly parsed: boolean;
  readonly bold: boolean;
  readonly italic: boolean;
  /** Font size in CSS pixels. */
  readonly size: number;
  readonly family: string;
}

const CSS_DEFAULT_FONT = Object.freeze({
  parsed: true,
  bold: false,
  italic: false,
  size: 16,
  family: 'sans-serif',
}) satisfies CssFont;

const ABSOLUTE_SIZES: Record<string, number> = {
  'xx-small': 9,
  'x-small': 10,
  small: 13,
  medium: 16,
  large: 18,
  'x-large': 24,
  'xx-large': 32,
};

/**
 * Parse the CSS `font` shorthand the canvas accepts. Style keywords may appear
 * in any order before the size; the size must be followed by a family list.
 */
export function parseCssFont(font: string): CssFont {
  const text = String(font || '').trim();
  if (!text) return CSS_DEFAULT_FONT;
  const italic = /(^|\s)(italic|oblique)(\s|$)/i.test(text);
  const bold = /(^|\s)(bold|bolder|[6-9]00)(\s|$)/i.test(text);
  let size: number = CSS_DEFAULT_FONT.size;
  let rest = '';
  const sizeMatch = /(^|\s)(\d+(?:\.\d+)?)(px|pt|em|rem|%)(?=\s|\/|$)/.exec(
    text,
  );
  const keywordMatch =
    /(^|\s)(xx?-small|small|medium|large|x?-large|xx-large)(?=\s|\/|$)/i.exec(
      text,
    );
  if (sizeMatch) {
    const value = Number(sizeMatch[2]);
    const unit = sizeMatch[3] ?? 'px';
    let unitScale: number;
    switch (unit) {
      case 'pt':
        unitScale = 4 / 3;
        break;
      case 'em':
      case 'rem':
        unitScale = 16;
        break;
      case '%':
        unitScale = 0.16;
        break;
      default:
        unitScale = 1;
    }
    size = value * unitScale;
    rest = text.slice((sizeMatch.index ?? 0) + sizeMatch[0].length);
  } else if (keywordMatch) {
    size = ABSOLUTE_SIZES[keywordMatch[2].toLowerCase()] ?? 16;
    rest = text.slice((keywordMatch.index ?? 0) + keywordMatch[0].length);
  } else {
    return { parsed: false, bold, italic, size: 0, family: '' };
  }
  // Drop an optional `/line-height`; keep the whole family list for `ctx.font`.
  const family = rest.replace(/^\s*\/[^,\s]*/, '').trim();
  if (!family) return { parsed: false, bold, italic, size, family: '' };
  return { parsed: true, bold, italic, size, family };
}

/** First family name of a list, without its quotes. */
export function firstFontFamily(family: string): string {
  return (
    family
      .split(',')[0]!
      .trim()
      .replace(/^["']|["']$/g, '') || 'sans-serif'
  );
}
