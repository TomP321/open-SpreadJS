import { Style, LineBorder, clone } from '../primitives.ts';
import { object as asRecord, type JsonRecord } from '../serialization.ts';
import type { ThemeStyleJSON } from './table-theme-data.ts';

export function styleFromTheme(style?: ThemeStyleJSON): Style | undefined {
  if (!style) return undefined;
  const result = new Style();
  const entries: [string, unknown][] = Object.entries(style);
  for (const [key, raw] of entries) {
    if (raw === undefined || raw === null) continue;
    if (key.startsWith('border') && typeof raw === 'object') {
      const border = asRecord(raw);
      result[key] = new LineBorder(
        String(border.color ?? 'black'),
        Number(border.style ?? 0),
      );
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
  // Preserve Object.entries semantics for raw values, including errors for nullish input.
  for (const [key, raw] of Object.entries(value as JsonRecord)) {
    if (raw && typeof raw === 'object' && key.startsWith('border')) {
      const border = asRecord(raw);
      style[key] = new LineBorder(
        String(border.color ?? 'black'),
        Number(border.style ?? 0),
      );
    } else style[key] = raw;
  }
  return style;
}

export function cloneBorder(value: unknown): LineBorder {
  // Border values come from the dynamic Style slots; no coercion or validation is added.
  const border = value as LineBorder;
  const copy = new LineBorder(border.color, border.style);
  copy.level = 20;
  return copy;
}
export function objectRecord(value: unknown): JsonRecord {
  return asRecord(value);
}
