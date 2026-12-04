import type { Worksheet } from '../worksheet.ts';
import { columnLabel } from '../rendering-geometry.ts';
import { list, object } from '../serialization.ts';
import { storedAutoFormatter } from '../auto-format.ts';
import { applyFormatter, parseWithFormatter } from '../formatter.ts';
import { type MaskOptions, applyMask } from '../features/input-mask.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function getText(sheet: Worksheet, row: number, col: number, area = VIEW): string {
    if (sheet.options.showFormulas && sheet.getFormula(row, col, area))
      return '=' + sheet.getFormula(row, col, area);
    const value = sheet.getValue(row, col, area);
    if (value == null) {
      // TASK 132 (trial `t132-b1/b4b`): a header cell answers its default label —
      // the column letters / row numbers, whatever the sheet's row/column counts.
      if (area === SheetArea.colHeader) return columnLabel(Math.max(0, col));
      // TASK 132 (trial `t132-q1/q5`): the row labels answer only in column 0 of the
      // row-header area; the rest of the area reads as empty (getValue answers null).
      if (area === SheetArea.rowHeader) return col === 0 ? String(Math.max(0, row) + 1) : '';
      return '';
    }
    if (value === 0 && !sheet.options.showZeros) return '';
    if (value && typeof value === 'object' && 'richText' in value)
      return list(value.richText)
        .map((x) => String(object(x).text ?? ''))
        .join('');
    const formatter = sheet.getFormatter(row, col, area);
    // TASK 138 (`e-type-*-commit`, Windows): a typed value's cached automatic format paints the cell
    // (measured: `50%` -> `getText() === '50%'`) while `getFormatter()` keeps answering the plain
    // cascade value — so the fallback lives in the text path, not in the formatter getter.
    const auto = !formatter && area === VIEW ? storedAutoFormatter(sheet, row, col) : undefined;
    return applyFormatter(auto ?? formatter, value);
}

export function setText(sheet: Worksheet, row: number, col: number, value: string, area = VIEW): void {
    const formatter = sheet.getFormatter(row, col, area);
    const parsed = parseWithFormatter(formatter, value, true); // TASK 134 `setText_date`: setText parses like the trial (number only on General)
    sheet.setValue(row, col, parsed ?? value, area);
}

/**
 * TASK 155 item 1: read a committed cell TEXT the way the trial's editor does — mask first, then
 * the cell's formatter (a General cell parses dates, percent/currency/grouped numbers, booleans),
 * falling back to the raw text when nothing parses. Shared by the interactive editor
 * (`interaction.parseText`) and the `editCell` command's `autoFormat` path; `setText` is the
 * deliberately stricter API path (TASK 134: percent/currency/paren text stays a string there).
 */
export function parseEditText(sheet: Worksheet, row: number, col: number, text: string, area = VIEW): unknown {
    // Style extension slots store unknown values; the editor consumes the mask payload as MaskOptions.
    const mask = sheet.getActualStyle(row, col, area).mask as MaskOptions | undefined;
    if (mask?.pattern) return applyMask(text, mask);
    if (!text) return null;
    const format = sheet.getFormatter(row, col, area);
    return parseWithFormatter(format, text, false) ?? text;
}
