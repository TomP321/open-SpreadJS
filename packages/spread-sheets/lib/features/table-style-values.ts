import { Style, LineBorder, clone } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import type { ThemeStyleJSON } from './table-theme-data.ts';

export function styleFromTheme(style?: ThemeStyleJSON): Style | undefined {
  if (!style) return undefined;
  const result = new Style();
  for (const [key, raw] of Object.entries(style)) {
    if (raw === undefined || raw === null) continue;
    if (key.startsWith('border') && typeof raw === 'object') {
      const border = raw as { color?: string; style?: number };
      result[key] = new LineBorder(String(border.color ?? 'black'), Number(border.style ?? 0));
    } else result[key] = clone(raw);
  }
  return result;
}
export function mergeStyle(target: Style, source?: Style): void {
  if (source) Object.assign(target, source);
}

export function styleFromProps(value: unknown): Style {
  if (value instanceof Style) return value;
  const style = new Style();
  for (const [key, raw] of Object.entries(value as JsonRecord)) {
    if (raw && typeof raw === 'object' && key.startsWith('border')) {
      const border = raw as JsonRecord;
      style[key] = new LineBorder(String(border.color ?? 'black'), Number(border.style ?? 0));
    } else style[key] = raw;
  }
  return style;
}

export function cloneBorder(value: unknown): LineBorder {
  const border = value as LineBorder;
  const copy = new LineBorder(border.color, border.style);
  copy.level = 20;
  return copy;
}
export function objectRecord(value: unknown): JsonRecord {
  return value && typeof value === 'object' ? (value as JsonRecord) : {};
}
