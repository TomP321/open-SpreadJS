import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import { Comment } from '../comments.ts';
import { CopyToOptions } from './enums.ts';

export function transferComments(
  sheet: Worksheet,
  from: Range,
  target: Range,
  tr: number,
  tc: number,
  option: number,
  move: boolean,
  comments: JsonRecord[],
  threads: { row: number; col: number; json: JsonRecord }[],
): void {
  if (option & CopyToOptions.comment) {
    for (const c of sheet.comments.all())
      if (
        target.contains(c.rowIndex(), c.colIndex()) ||
        (move && from.contains(c.rowIndex(), c.colIndex()))
      )
        sheet.comments.remove(c.rowIndex(), c.colIndex());
    for (const raw of comments) {
      const c = new Comment();
      c.fromJSON(raw);
      sheet.comments.set(
        Number(raw.rowIndex) - from.row + tr,
        Number(raw.colIndex) - from.col + tc,
        c,
      );
    }
    for (const t of sheet.threadedComments.all())
      if (
        target.contains(t.row(), t.col()) ||
        (move && from.contains(t.row(), t.col()))
      )
        sheet.threadedComments.remove(t.row(), t.col());
    for (const t of threads) {
      const thread = sheet.threadedComments.add(
        t.row - from.row + tr,
        t.col - from.col + tc,
      );
      thread?.fromJSON(t.json);
    }
  }
}
