/**
 * TASK 134 (battery 5): the trial keeps a cell-value rule's bound value in "expression form" —
 * numbers stay numbers, anything else is the quoted text `="…"`. `value1()`/`value2()` and the
 * JSON all report that form; `formula()` reports the same text without the leading `=`.
 */
export function cellExpr(value: unknown): string | number {
  if (typeof value === 'number') return value;
  const text = value === undefined || value === null ? '' : String(value);
  // TASK 146 battery (cf/highlightCellsRulesGreaterThan, official probe): a FORMULA operand is kept
  // in expression form (`value1:"=100"`, `formula:"100"`) — only plain text gets quoted.
  if (text.startsWith('=')) return text;
  return '="' + text.replace(/"/g, '""') + '"';
}

/** Inverse of `cellExpr` for JSON that stores the expression form. */
export function cellValue(raw: unknown): unknown {
  if (typeof raw !== 'string') return raw;
  const m = /^"([\s\S]*)"$/.exec(raw.startsWith('=') ? raw.slice(1) : raw);
  if (m) return m[1].replace(/""/g, '"');
  return raw;
}
