import { storedAutoFormatter } from '../auto-format.ts';
import { Style } from '../primitives.ts';
import { GeneralFormatter } from '../formatter.ts';
import { generalNumberText } from '../general-fit.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function text(
  renderer: WorkbookRenderer,
  row: number,
  col: number,
  value: unknown,
  style: Style,
): string {
  const s = renderer.sheet!;
  if (s.options.showFormulas && s.getFormula(row, col))
    return '=' + s.getFormula(row, col);
  if (value == null || (value === 0 && !s.options.showZeros)) return '';
  // TASK 138 (`e-type-*-commit`, Windows): a typed value paints with the automatic format the
  // trial cached in its style (`50%` -> "50%"); the resolved style does not carry it, so look it
  // up here (guarded by the sheet's `_autoFormatters` flag — one boolean on ordinary sheets).
  const auto =
    style.formatter === undefined ||
    style.formatter === null ||
    style.formatter === ''
      ? storedAutoFormatter(s, row, col)
      : undefined;
  const pattern =
    typeof style.formatter === 'string' && style.formatter
      ? style.formatter
      : auto;
  if (!pattern && !(value instanceof Date) && typeof value !== 'object') {
    // TASK 91 (2b): a plain number without a formatter paints the `General` text, which
    // follows the current culture's decimal separator (`396,5` under it-it).
    if (typeof value === 'boolean') return String(value).toUpperCase();
    return typeof value === 'number' ? generalNumberText(value) : String(value);
  }
  if (typeof pattern === 'string') {
    let formatter = renderer.formatters.get(pattern);
    if (!formatter)
      renderer.formatters.set(
        pattern,
        (formatter = new GeneralFormatter(pattern)),
      );
    return formatter.format(value);
  }
  return s.getText(row, col);
}
