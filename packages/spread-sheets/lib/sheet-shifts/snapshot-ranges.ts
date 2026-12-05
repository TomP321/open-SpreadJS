import type { Worksheet } from '../worksheet.ts';
import { Range, clone } from '../primitives.ts';
import { Comment } from '../comments.ts';
import { Events } from '../events.ts';

export function snapshotRanges(sheet: Worksheet, ranges: Range[]): () => void {
  const data = sheet.area(),
    contains = (row: number, col: number) =>
      ranges.some((range) => range.contains(row, col));
  // The const assertion retains the coordinate/payload tuple for restoring the snapshot.
  const cells = [...data.cells.entries()]
    .filter(([row, col]) => contains(row, col))
    .map(([row, col, cell]) => [row, col, clone(cell)] as const);
  const spans = data.spans
    .filter((span) =>
      ranges.some((range) =>
        range.intersect(span.row, span.col, span.rowCount, span.colCount),
      ),
    )
    .map(clone);
  const notes = sheet.comments
    .all()
    .filter((note) => contains(note.rowIndex(), note.colIndex()))
    .map((note) => note.toJSON());
  const threads = sheet.threadedComments
    .all()
    .filter((thread) => contains(thread.row(), thread.col()))
    .map((thread) => ({
      row: thread.row(),
      col: thread.col(),
      json: thread.toJSON(),
    }));
  return () => {
    const old = new Map<string, { row: number; col: number; value: unknown }>();
    for (const [row, col, cell] of data.cells.entries())
      if (contains(row, col)) {
        old.set(`${row}:${col}`, { row, col, value: cell.value });
        data.cells.set(row, col, undefined);
      }
    for (const [row, col, cell] of cells) {
      if (!old.has(`${row}:${col}`))
        old.set(`${row}:${col}`, { row, col, value: undefined });
      data.cells.set(row, col, clone(cell));
    }
    data.spans = data.spans
      .filter(
        (span) =>
          !ranges.some((range) =>
            range.intersect(span.row, span.col, span.rowCount, span.colCount),
          ),
      )
      .concat(spans.map(clone));
    for (const note of sheet.comments.all())
      if (contains(note.rowIndex(), note.colIndex()))
        sheet.comments.remove(note.rowIndex(), note.colIndex());
    for (const raw of notes) {
      const note = new Comment();
      note.fromJSON(raw);
      sheet.comments.set(note.rowIndex(), note.colIndex(), note);
    }
    for (const thread of sheet.threadedComments.all())
      if (contains(thread.row(), thread.col()))
        sheet.threadedComments.remove(thread.row(), thread.col());
    for (const t of threads) {
      const thread = sheet.threadedComments.add(t.row, t.col);
      thread?.fromJSON(t.json);
    }
    for (const { row, col, value } of old.values()) {
      const next = sheet.getValue(row, col);
      if (!Object.is(value ?? null, next)) {
        sheet.markDirty(row, col, value, next);
        sheet._emit(Events.ValueChanged, {
          sheet: sheet,
          sheetName: sheet.name(),
          row,
          col,
          oldValue: value ?? null,
          newValue: next,
        });
      }
      const formula = sheet._getFormula(row, col); // TASK 114: raw canonical text (see transferRange)
      if (formula) sheet.queueCalc({ kind: 'formula', row, col, formula });
      else sheet.queueCalc({ kind: 'value', row, col, value: next });
    }
    sheet.invalidateLayout();
  };
}
