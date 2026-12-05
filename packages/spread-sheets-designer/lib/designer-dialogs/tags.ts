import type { DesignerApi as Designer } from '../designer-api.ts';
import { activeSheet } from '../commands/actions.ts';
import { messageText } from '../resolve.ts';

export function showCellTagDialog(d: Designer, row: number, col: number): void {
  const sheet = activeSheet(d);
  const current = sheet.getRange(row, col, 1, 1).tag();
  d.showDialog(
    'cellTagDialogTemplate',
    { tag: current == null ? '' : String(current) },
    (data) => {
      sheet
        .getRange(row, col, 1, 1)
        .tag(data.cleared ? undefined : String(data.tag ?? ''));
      d.invalidate();
    },
    () => undefined,
  );
}
/** Tag... on a row/column header cell: the trial titles these dialogs per header kind. */
export function showHeaderTag(
  d: Designer,
  axis: 'row' | 'col',
  index: number,
): void {
  const sheet = activeSheet(d);
  const area = axis === 'row' ? 2 : 1;
  const range =
    axis === 'row'
      ? sheet.getRange(Math.max(0, index), 0, 1, 1, area)
      : sheet.getRange(0, Math.max(0, index), 1, 1, area);
  const current = range.tag();
  d.showDialog(
    'cellTagDialogTemplate',
    {
      dialogTitle:
        axis === 'row'
          ? messageText(d, 'rowTagDialog', 'Row Tag Dialog')
          : messageText(d, 'columnTagDialog', 'Column Tag Dialog'),
      tag: current == null ? '' : String(current),
    },
    (data) => {
      range.tag(data.cleared ? undefined : String(data.tag ?? ''));
      d.invalidate();
    },
    () => undefined,
  );
}
/** Tag... on the sheet corner. */
export function showCornerTag(d: Designer): void {
  const sheet = activeSheet(d);
  const range = sheet.getRange(0, 0, 1, 1, 0);
  const current = range.tag();
  d.showDialog(
    'cellTagDialogTemplate',
    { tag: current == null ? '' : String(current) },
    (data) => {
      range.tag(data.cleared ? undefined : String(data.tag ?? ''));
      d.invalidate();
    },
    () => undefined,
  );
}
