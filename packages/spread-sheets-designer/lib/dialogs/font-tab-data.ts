/* ---------------- Font tab (task 43) ----------------
 * Trial layout (tab-content px): Font / Font style / Size list-editors (input + 28px-item list)
 * across the top; Underline combo + Effects fieldset bottom-left; Color dropdown + Preview
 * fieldset bottom-right. The trial's Font style list starts with "Normal" and its Effects group
 * only has Strikethrough. Every widget edit sends the whole `font` state so OK writes exactly
 * the trial's combination: fontFamily / fontStyle+fontWeight / fontSize / foreColor and
 * textDecoration = underline bits | lineThrough. */
export const FONT_LISTS = [
  'Arial',
  'Arial Black',
  'Calibri',
  'Cambria',
  'Candara',
  'Century',
  'Courier New',
  'Comic Sans MS',
  'Garamond',
  'Georgia',
  'Malgun Gothic',
  'Mangal',
  'Meiryo',
  'MS Gothic',
  'MS Mincho',
  'MS PGothic',
  'MS PMincho',
  'Tahoma',
  'Times',
  'Times New Roman',
  'Trebuchet MS',
  'Verdana',
  'Wingdings',
];

export const FONT_STYLES = ['Normal', 'Italic', 'Bold', 'Bold Italic'];

export const FONT_SIZES = [
  '8',
  '9',
  '10',
  '11',
  '12',
  '14',
  '16',
  '18',
  '20',
  '24',
  '26',
  '28',
  '36',
  '48',
  '72',
];

export const UNDERLINE_ITEMS = [
  'None',
  'Single',
  'Double',
  'Single Accounting',
  'Double Accounting',
];

export interface FontState {
  family: string;
  style: string;
  size: string;
  underline: number;
  strike: boolean;
  color: string;
  touched?: string[];
}

export function readFontState(data: Record<string, unknown>): FontState {
  // FontTab writes a FontState under the dynamic font key.
  const given = data.font as FontState | undefined;
  if (given) return given;
  return {
    family: String(data.fontFamily ?? 'Calibri'),
    style: String(data.fontStyle ?? 'Normal'),
    size: String(data.fontSize ?? '11'),
    underline: Number(data.underlineIndex ?? 0),
    strike: !!data.strikethrough,
    color: String(data.color ?? '#000000'),
    touched: [],
  };
}
