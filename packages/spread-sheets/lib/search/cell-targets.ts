import { GC } from '../generated/enums.ts';
import { getText } from '../sheet-cells.ts';
import type { CellData } from '../sheet-common.ts';
import type { Worksheet } from '../worksheet.ts';
import type { SearchCondition } from './records.ts';

const { SheetArea } = GC.Spread.Sheets;
const { SearchFoundFlags } = GC.Spread.Sheets.Search;

/** One searchable record of a cell. */
interface CellTarget {
  flag: number;
  text: string;
}

/** Text of a threaded comment: the plain text of every reply block. */
function threadedText(thread: { all(): { message?: unknown }[] }): string {
  const parts: string[] = [];
  const walk = (node: unknown): void => {
    if (typeof node === 'string') {
      parts.push(node);
      return;
    }
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    if (node && typeof node === 'object') {
      // Thread blocks have dynamic keys; only the object shape is known and values remain unknown.
      const record = node as Record<string, unknown>;
      // A text block is `{ type: ContentType.text, value: 'the text' }`.
      if (typeof record.value === 'string') parts.push(record.value);
      else
        for (const key of ['text', 'blocks', 'elements'])
          if (key in record) walk(record[key]);
    }
  };
  for (const reply of thread.all()) walk(reply?.message);
  return parts.join('');
}

/** The searchable texts of one cell, in ascending target order. */
export function cellTargets(
  sheet: Worksheet,
  row: number,
  col: number,
  condition: SearchCondition,
  cell: CellData | undefined,
): CellTarget[] {
  const target = condition.searchTarget ?? SearchFoundFlags.cellText;
  const area = condition.sheetArea ?? SheetArea.viewport;
  const text = getText(sheet, row, col, area);
  const out: CellTarget[] = [];
  if (target & SearchFoundFlags.cellText)
    out.push({ flag: SearchFoundFlags.cellText, text });
  if (target & SearchFoundFlags.cellTag) {
    const tag = cell?.tag ?? sheet.areas.get(area)?.tag;
    out.push({
      flag: SearchFoundFlags.cellTag,
      text: tag === undefined || tag === null ? '' : String(tag),
    });
  }
  // The trial reads the formula of a cell with its `=`, and the text the cell
  // displays when it has no formula at all (probe items `formulaText`, `formula`).
  if (target & SearchFoundFlags.cellFormula)
    out.push({
      flag: SearchFoundFlags.cellFormula,
      text: cell?.formula ? `=${cell.formula}` : text,
    });
  if (target & SearchFoundFlags.cellComment) {
    const comment = sheet.comments.get(row, col);
    out.push({
      flag: SearchFoundFlags.cellComment,
      text: comment ? comment.text() : '',
    });
  }
  if (target & SearchFoundFlags.cellThreadedComment) {
    const thread = sheet.threadedComments.get(row, col);
    out.push({
      flag: SearchFoundFlags.cellThreadedComment,
      text: thread ? threadedText(thread) : '',
    });
  }
  return out;
}
