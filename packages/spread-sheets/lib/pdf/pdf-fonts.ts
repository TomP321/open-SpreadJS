import {
  HELVETICA_ASCII,
  HELVETICA_BOLD_ASCII,
  TIMES_ASCII,
  TIMES_BOLD_ASCII,
  TIMES_ITALIC_ASCII,
  TIMES_BOLD_ITALIC_ASCII,
  HIGH_BASE_LETTERS,
} from './pdf-font-metrics.ts';
import { winAnsiByteFor } from './pdf-winansi.ts';
export { winAnsiByteFor } from './pdf-winansi.ts';
export { parseCssFont, firstFontFamily, type CssFont } from './pdf-css-font.ts';

/** A base-14 font: PostScript name, AFM metrics and the CSS families it serves. */
export interface Base14Font {
  readonly name: string;
  readonly widths: readonly number[];
  readonly ascender: number;
  readonly descender: number;
}

function buildWidths(ascii: readonly number[]): number[] {
  const widths = new Array<number>(256).fill(ascii[110 - 32] /* 'n' */);
  for (let i = 0; i < ascii.length; i++) widths[32 + i] = ascii[i];
  widths[160] = ascii[0];
  for (const [code, base] of Object.entries(HIGH_BASE_LETTERS)) {
    let width = 0;
    for (let i = 0; i < base.length; i++)
      width += ascii[base.charCodeAt(i) - 32] ?? 0;
    widths[Number(code)] = width;
  }
  return widths;
}

function font(
  name: string,
  ascii: readonly number[],
  ascender: number,
  descender: number,
): Base14Font {
  return { name, widths: buildWidths(ascii), ascender, descender };
}

export const BASE14_FONTS: Record<string, Base14Font> = {
  Helvetica: font('Helvetica', HELVETICA_ASCII, 718, -207),
  'Helvetica-Bold': font('Helvetica-Bold', HELVETICA_BOLD_ASCII, 718, -207),
  'Helvetica-Oblique': font('Helvetica-Oblique', HELVETICA_ASCII, 718, -207),
  'Helvetica-BoldOblique': font(
    'Helvetica-BoldOblique',
    HELVETICA_BOLD_ASCII,
    718,
    -207,
  ),
  'Times-Roman': font('Times-Roman', TIMES_ASCII, 683, -217),
  'Times-Bold': font('Times-Bold', TIMES_BOLD_ASCII, 683, -217),
  'Times-Italic': font('Times-Italic', TIMES_ITALIC_ASCII, 683, -217),
  'Times-BoldItalic': font(
    'Times-BoldItalic',
    TIMES_BOLD_ITALIC_ASCII,
    683,
    -217,
  ),
  Courier: font('Courier', new Array(95).fill(600), 629, -157),
  'Courier-Bold': font('Courier-Bold', new Array(95).fill(600), 629, -157),
  'Courier-Oblique': font(
    'Courier-Oblique',
    new Array(95).fill(600),
    629,
    -157,
  ),
  'Courier-BoldOblique': font(
    'Courier-BoldOblique',
    new Array(95).fill(600),
    629,
    -157,
  ),
};

export interface PdfFontSelection {
  readonly fontKey: keyof typeof BASE14_FONTS;
  /** Font size in the canvas' own units (CSS pixels of the current transform). */
  readonly size: number;
}

/**
 * Pick the base-14 font for a family name (Task 17 adds TrueType embedding).
 * Trial rule (TASK 117 probes on 27 families): the only family names that get
 * their own base-14 pair are the exact (case-insensitive) names `Helvetica`
 * and `Courier` — everything else, including `Arial`, `Calibri`,
 * `Times New Roman`, `Courier New` and the generic keywords, exports as
 * Times with the bold/italic variants. The size keeps the canvas' own unit.
 */
export function selectFont(
  cssFont: string,
  size: number,
  bold: boolean,
  italic: boolean,
): PdfFontSelection {
  const name = String(cssFont || '')
    .trim()
    .toLowerCase();
  let variant: string;
  switch (name) {
    case 'courier':
      if (bold) variant = italic ? 'Courier-BoldOblique' : 'Courier-Bold';
      else variant = italic ? 'Courier-Oblique' : 'Courier';
      break;
    case 'helvetica':
      if (bold) variant = italic ? 'Helvetica-BoldOblique' : 'Helvetica-Bold';
      else variant = italic ? 'Helvetica-Oblique' : 'Helvetica';
      break;
    default:
      if (bold) variant = italic ? 'Times-BoldItalic' : 'Times-Bold';
      else variant = italic ? 'Times-Italic' : 'Times-Roman';
  }
  return { fontKey: variant, size };
}

/** Advance width of `text` in em units for a base-14 font (sum of 1/1000 widths). */
export function textEmWidth(
  fontKey: keyof typeof BASE14_FONTS,
  text: string,
  missing?: number[],
): number {
  const widths = BASE14_FONTS[fontKey].widths;
  let total = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.codePointAt(i)!;
    if (code > 0xffff) i++;
    const byte = winAnsiByteFor(code);
    if (byte === null) {
      missing?.push(code);
      total += widths[0x3f];
      continue;
    }
    total += widths[byte];
  }
  return total / 1000;
}
