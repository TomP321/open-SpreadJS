/** The cached automatic format inside a stored cell style record (either spelling). */
export function autoFormatterCache(style: unknown): string | undefined {
  if (!style || typeof style !== 'object') return undefined;
  // The stored style is an open record; both private cache spellings are supported.
  const storedStyle = style as {
    _autoFormatter?: { formatCached?: unknown };
    autoFormatter?: { formatCached?: unknown };
  };
  const cache = storedStyle._autoFormatter ?? storedStyle.autoFormatter;
  return typeof cache?.formatCached === 'string' && cache.formatCached
    ? cache.formatCached
    : undefined;
}

/**
 * The cell's cached automatic number format (written by the edit-commit path in
 * `command-constants.ts`), read straight from the stored cell style: the trial keeps it out of
 * `getFormatter()`/`getActualStyle().formatter` and applies it only while producing the cell text.
 */
export function storedAutoFormatter(
  sheet: {
    cell(
      row: number,
      col: number,
      area?: number,
    ): { style?: unknown } | undefined;
  },
  row: number,
  col: number,
): string | undefined {
  if (row < 0 || col < 0) return undefined;
  return autoFormatterCache(sheet.cell(row, col)?.style);
}
