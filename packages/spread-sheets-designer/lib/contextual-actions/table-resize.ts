import { parseA1, toA1 } from '../commands/insert.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { messageText } from '../resolve.ts';
import type { Bounds, Table } from './shared.ts';

/** "Resize Table" dialog: the trial prefills the table's own range and keeps its header row. */
export function showResizeTableDialog(d: Designer, table: Table): void {
  const range = table.range();
  const current = toA1(range, true);
  const data: { table: unknown; range: string } = {
    table: table.name(),
    range: current,
  };
  d.showDialog(
    'resizeTableDialogTemplate',
    data,
    (submitted) => {
      const reference = String(submitted.range ?? '').trim();
      let next: Bounds;
      try {
        next = parseA1(reference.replace(/\$/g, ''));
      } catch {
        d.showMessageBox(
          messageText(d, 'invalidRange', 'The range is not valid.'),
          messageText(d, 'resizeTable', 'Resize Table'),
          3,
        );
        return;
      }
      if (next.row !== range.row) {
        d.showMessageBox(
          messageText(
            d,
            'headersSameRow',
            'The headers must remain in the same row.',
          ),
          messageText(d, 'resizeTable', 'Resize Table'),
          3,
        );
        return;
      }
      const overlaps =
        next.col < range.col + range.colCount &&
        range.col < next.col + next.colCount;
      if (!overlaps || next.rowCount < 1 || next.colCount < 1) {
        d.showMessageBox(
          messageText(
            d,
            'overlapRange',
            'The resulting table range must overlap the original table range.',
          ),
          messageText(d, 'resizeTable', 'Resize Table'),
          3,
        );
        return;
      }
      d.runUndoable('resizeTableRange', {
        data: {
          table: table.name(),
          row: next.row,
          col: next.col,
          rowCount: next.rowCount,
          colCount: next.colCount,
        },
      });
    },
    (error) => {
      if (
        /* Dialog rejections expose message on Error or an error-like object. */ (
          error as Error
        )?.message !== 'Cancelled'
      )
        d.showMessageBox(
          String(error),
          messageText(d, 'resizeTable', 'Resize Table'),
          3,
        );
    },
  );
}
