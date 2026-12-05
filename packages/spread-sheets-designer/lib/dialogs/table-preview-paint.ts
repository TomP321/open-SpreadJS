import type { TableElementStyle } from './table-element-style.ts';
import { previewCellMatches } from './table-preview-grid.ts';

export interface PreviewTheme {
  styles: Record<string, TableElementStyle>;
  /** Optional stripe sizes: a size of N repeats the band every N rows/columns. */
  sizes?: Record<string, number>;
  /** Optional cell matcher override (the pivot dialog paints a different grid). */
  matches?: (key: string, row: number, col: number) => boolean;
}

/** Resolves the paint style of one preview cell (whole table first, element on top). */
export function cellPaint(
  theme: PreviewTheme,
  row: number,
  col: number,
  selected?: string,
): TableElementStyle | undefined {
  let paint: TableElementStyle | undefined;
  const matches = theme.matches ?? previewCellMatches;
  const keys = Object.keys(theme.styles).filter((key) =>
    matches(key, row, col),
  );
  // The selected element paints last so the user sees exactly what they edit.
  if (selected && keys.includes(selected)) {
    keys.splice(keys.indexOf(selected), 1);
    keys.push(selected);
  }
  for (const key of keys) {
    const style = theme.styles[key];
    if (!style) continue;
    paint = paint
      ? { ...paint, ...style, borders: style.borders ?? paint.borders }
      : style;
  }
  return paint;
}
