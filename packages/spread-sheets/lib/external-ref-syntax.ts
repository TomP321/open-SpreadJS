/** `Sheet1` inside `[Book1.xlsx]Sheet1!A1` may also be written quoted. */
export function unquoteSheetName(name: string): string {
  const trimmed = name.trim();
  if (/^'.*'$/.test(trimmed)) return trimmed.slice(1, -1).replace(/''/g, "'");
  return trimmed;
}

/**
 * Splits a bracketed reference into workbook name and path. Excel writes the
 * path form as `[C:\files\[Book1.xlsx]]`; the bare form has an empty path.
 */
export function splitExternalReference(bracketed: string): {
  name: string;
  path: string;
} {
  const text = bracketed.replace(/^\[/, '').replace(/\]$/, '');
  const nested = /\[([^\[\]]*)\]\s*$/.exec(text);
  if (nested) return { name: nested[1]!, path: text.slice(0, nested.index) };
  const separator = Math.max(text.lastIndexOf('\\'), text.lastIndexOf('/'));
  if (separator >= 0)
    return {
      name: text.slice(separator + 1),
      path: text.slice(0, separator + 1),
    };
  return { name: text, path: '' };
}

/**
 * `true` when bracketed text names a workbook file rather than a table column.
 *
 * Structured paths are never workbook files: `[@[obj].[a.b]]` ends with a
 * bracketed column name that happens to contain a dot, so only a leading path
 * (`[C:\files\...]`) or a bare file name with no `@`/`#`/bracket in front of the
 * extension counts.
 */
export function looksExternal(bracketed: string): boolean {
  const text = bracketed.replace(/^\[/, '').replace(/\]$/, '');
  if (!text) return false;
  if (text.includes('#') || text.includes('@')) return false;
  if (text.includes('\\') || text.includes('/')) return true;
  const nested = /\[([^\[\]]*)\]$/.exec(text);
  if (nested) {
    // Excel writes the path form as `[C:\dir\[Book1.xlsx]]`: the part in front of
    // the nested bracket is a directory path, and a structured column is not.
    const prefix = text.slice(0, nested.index);
    return (
      !prefix.includes('[') &&
      prefix.length > 0 &&
      (prefix.includes('\\') || prefix.includes('/'))
    );
  }
  return /^[^\[\]#@]*\.[A-Za-z0-9]{2,4}$/.test(text);
}
