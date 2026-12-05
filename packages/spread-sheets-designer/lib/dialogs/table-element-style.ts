import { recordView } from '../core-internals.ts';

export type TableBorderStyle = { style: number; color?: string };
/** The dialog's own normalized element style (what the Format Cells tabs produce). */
export interface TableElementStyle {
  backColor?: string;
  foreColor?: string;
  family: string;
  italic: boolean;
  bold: boolean;
  /** Point size, already suffixed (`'11pt'`). */
  size: string;
  borders: Record<
    'left' | 'right' | 'top' | 'bottom' | 'horizontal' | 'vertical',
    TableBorderStyle
  >;
}

// Preserve the literal key tuple used to index the six border slots.
export const BORDER_KEYS = [
  'left',
  'right',
  'top',
  'bottom',
  'horizontal',
  'vertical',
] as const;

/** The style a freshly opened element carries (the trial's untouched element). */
export function emptyTableElementStyle(): TableElementStyle {
  const none = (): TableBorderStyle => ({ style: 0 });
  return {
    family: 'Calibri',
    italic: false,
    bold: false,
    size: '11pt',
    borders: {
      left: none(),
      right: none(),
      top: none(),
      bottom: none(),
      horizontal: none(),
      vertical: none(),
    },
  };
}

/** The JSON the trial writes for one element style (all six borders always present). */
export function tableElementStyleJSON(
  style: TableElementStyle,
): Record<string, unknown> {
  const font = `${style.italic ? 'italic' : 'normal'} ${style.bold ? 'bold' : 'normal'} ${style.size} ${style.family}`;
  const record: Record<string, unknown> = {};
  if (style.backColor) record.backColor = style.backColor;
  if (style.foreColor) record.foreColor = style.foreColor;
  for (const key of BORDER_KEYS) {
    const border = style.borders[key];
    record[`border${key[0]!.toUpperCase()}${key.slice(1)}`] = border.color
      ? { color: border.color, style: border.style }
      : { style: border.style };
  }
  record.fontStyle = style.italic ? 'italic' : 'normal';
  record.fontWeight = style.bold ? 'bold' : 'normal';
  record.fontSize = style.size;
  record.fontFamily = style.family;
  record.font = font;
  return record;
}

/** The dialog body's `style` record for a stored theme element (undefined = untouched). */
export function tableElementStyleFromRecord(
  value: Record<string, unknown> | undefined,
): TableElementStyle {
  return value ? tableElementStyleFromJSON(value) : emptyTableElementStyle();
}

/** Reads a stored theme style record back into the dialog's element style. */
export function tableElementStyleFromJSON(value: unknown): TableElementStyle {
  const style = emptyTableElementStyle();
  const record = recordView(value ?? {});
  if (typeof record.backColor === 'string') style.backColor = record.backColor;
  if (typeof record.foreColor === 'string') style.foreColor = record.foreColor;
  if (typeof record.fontFamily === 'string') style.family = record.fontFamily;
  if (typeof record.fontSize === 'string') style.size = String(record.fontSize);
  style.bold = /bold|[6-9]00/.test(String(record.fontWeight ?? ''));
  style.italic = /italic|oblique/.test(String(record.fontStyle ?? ''));
  for (const key of BORDER_KEYS) {
    const border = record[`border${key[0]!.toUpperCase()}${key.slice(1)}`];
    if (border && typeof border === 'object') {
      const line = recordView(border);
      style.borders[key] = {
        style: Number(line.style ?? 0),
        color: line.color ? String(line.color) : undefined,
      };
    }
  }
  return style;
}
