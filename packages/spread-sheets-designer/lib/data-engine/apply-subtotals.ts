import type { Worksheet } from '../core-internals.ts';
import type { SubtotalData } from './types.ts';
import {
  SUBTOTAL_CODE,
  subtotalWord,
  valuesLooseEqual,
} from './subtotal-functions.ts';
import { removeSubtotalRows } from './remove-subtotals.ts';
import type { GroupRun } from './subtotal-functions.ts';
import { columnName } from './addresses.ts';
import { styleWriter } from '../core-internals.ts';

/**
 * Insert subtotal rows like the trial's Subtotal command: one summary row per
 * contiguous run of the group column plus a grand total ("Grand Total" for
 * Sum, "Grand <Function>" otherwise), row outlines around each group (detail
 * rows one level deeper than the summary row), bold labels in the group
 * column and SUBTOTAL formulas in the checked columns.
 */
export function applySubtotalToSheet(
  sheet: Worksheet,
  data: SubtotalData,
): void {
  const region = data.region;
  const subtotalFunction =
    SUBTOTAL_CODE[data.fn] !== undefined ? data.fn : 'Sum';
  const code = SUBTOTAL_CODE[subtotalFunction]!;
  const word = subtotalWord(subtotalFunction);
  if (data.replace) removeSubtotalRows(sheet);
  const groupCol = region.col + data.groupColumn;
  const firstData = region.row + 1;
  const lastData = region.row + region.rowCount - 1;
  if (lastData < firstData) return;
  // Contiguous runs sharing the group-column value (original indices).
  const groups: GroupRun[] = [];
  let runStart = firstData;
  for (let r = firstData + 1; r <= lastData + 1; r++) {
    if (
      r > lastData ||
      !valuesLooseEqual(
        sheet.getValue(r, groupCol),
        sheet.getValue(runStart, groupCol),
      )
    ) {
      groups.push({
        start: runStart,
        end: r - 1,
        key: sheet.getValue(runStart, groupCol),
      });
      runStart = r;
    }
  }
  if (!groups.length) return;
  // Planned row insertions: one per group plus the grand total, each with the
  // final layout position resolved after sorting.
  const below = data.summaryBelow !== false;
  type Pending = { at: number; grand: boolean; group?: GroupRun };
  const pending: Pending[] = groups.map((group) => ({
    at: below ? group.end + 1 : group.start,
    grand: false,
    group,
  }));
  pending.push({ at: below ? lastData + 1 : firstData, grand: true });
  // Ascending by position; at the same slot the grand total goes below the
  // last group summary (summaryBelow) or above the first group summary.
  pending.sort((left, right) => {
    if (left.at !== right.at) return left.at - right.at || 0;
    return below
      ? Number(left.grand) - Number(right.grand)
      : Number(right.grand) - Number(left.grand);
  });
  const finalOfOriginal = (r: number): number =>
    r + pending.filter((item) => item.at <= r).length;
  // Bottom-up keeps earlier (smaller) positions valid during addRows.
  for (let i = pending.length - 1; i >= 0; i--)
    sheet.addRows(pending[i]!.at, 1);
  const summaryColumns = (data.columns ?? []).filter(
    (index) =>
      index >= 0 && index < region.colCount && index !== data.groupColumn,
  );
  // TASK 108 (trial probe): with every "Add subtotal to" box unchecked the trial still inserts
  // the summary rows but writes NO SUBTOTAL formulas (the earlier "numeric columns" fallback
  // was wrong — measured by reading the trial DOM `input.checked` state and the sheet after OK).
  const formula = (colIndex: number, from: number, to: number): string =>
    `=SUBTOTAL(${code},${columnName(colIndex)}${from + 1}:${columnName(colIndex)}${to + 1})`;
  const finalFirst = finalOfOriginal(firstData);
  const finalLast = finalOfOriginal(lastData);
  // The trial bolds the label cell only, keeping the sheet's own font.
  const labelFont = (row: number): { font: string } => {
    const base =
      typeof sheet.getActualStyle === 'function'
        ? sheet.getActualStyle(row, groupCol)?.font
        : null;
    const rest = String(base ?? '')
      .replace(/^(normal\s+)+/i, '')
      .replace(
        /\b(bold|bolder|lighter|100|200|300|400|500|600|700|800|900)\b\s*/i,
        '',
      )
      .trim();
    return { font: `bold ${rest || '13.3px Calibri'}` };
  };
  let grandRow = -1;
  pending.forEach((item, i) => {
    const row = item.at + i;
    styleWriter(sheet).setStyleRecord(row, groupCol, labelFont(row));
    if (item.grand) {
      grandRow = row;
      sheet.setValue(row, groupCol, `Grand ${word}`);
      for (const column of summaryColumns)
        sheet.setFormula(
          row,
          region.col + column,
          formula(region.col + column, finalFirst, finalLast),
        );
      return;
    }
    const group = item.group!;
    const groupStart = finalOfOriginal(group.start);
    const groupEnd = finalOfOriginal(group.end);
    sheet.setValue(row, groupCol, `${String(group.key ?? '')} ${word}`.trim());
    for (const column of summaryColumns)
      sheet.setFormula(
        row,
        region.col + column,
        formula(region.col + column, groupStart, groupEnd),
      );
    // Outlines: summary row at level 0, detail rows one level deeper (trial).
    const outerStart = Math.min(groupStart, row),
      outerEnd = Math.max(groupEnd, row);
    sheet.rowOutlines.group(outerStart, outerEnd - outerStart + 1);
    sheet.rowOutlines.group(groupStart, groupEnd - groupStart + 1);
  });
  if (data.pageBreak) {
    // The trial breaks the page at the top of every group but the first (the
    // summary row when summaries sit above the data), and after the grand
    // total when the summaries sit below it.
    let firstRow = -1;
    pending.forEach((item, i) => {
      if (item.grand) return;
      const row = item.at + i;
      const blockStart = below ? finalOfOriginal(item.group!.start) : row;
      if (firstRow < 0) firstRow = blockStart;
      else sheet.setRowPageBreak(blockStart, true);
    });
    if (below && grandRow >= 0) sheet.setRowPageBreak(grandRow + 1, true);
  }
}
