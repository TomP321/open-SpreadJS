import { Style } from './primitive-style.ts';
import { getFont } from './style-font-state.ts';

export function clone<T>(value: T): T {
  if (value instanceof Date) return new Date(value.getTime()) as T;
  if (Array.isArray(value)) return value.map(clone) as T;
  if (value && typeof value === 'object') {
    const result = Object.create(Object.getPrototypeOf(value)) as Record<
      string,
      unknown
    >;
    for (const [key, item] of Object.entries(value)) result[key] = clone(item);
    // A Style's `font` shorthand lives on the prototype (TASK 79): carry its composed/raw value
    // across explicitly so clones keep the exact shorthand the source reports.
    if (value instanceof Style) {
      const font = getFont(value);
      if (font !== undefined) (result as unknown as Style).font = font;
    }
    return result as T;
  }
  return value;
}
