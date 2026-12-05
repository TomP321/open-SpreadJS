import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import { applyFormatCells } from '../commands/style-actions.ts';
import { newCellStyleSnapshot } from './custom-cell-style.ts';
import { buildFormatData } from './format-data.ts';

/** New Cell Style... dialog (Cell Styles gallery footer): the official shows a "Style" dialog with
 *  an auto-named "Style N" text field and Format... / OK / Cancel buttons; OK registers the active
 *  cell's resolved style as a workbook named style, which then gets a tile in the Custom section.
 *  TASK 111: `pendingName` reopens the dialog after the Format... round-trip with the typed name. */
export function showNewCellStyleDialog(
  d: Designer,
  pendingName?: string,
): void {
  const wb = d.getWorkbook();
  let index = 1;
  while (wb.getNamedStyle(`Style ${index}`)) index++;
  d.showDialog(
    'newCellStyleDialogTemplate',
    { name: pendingName ?? `Style ${index}` },
    (data: DialogData) => {
      d.createCustomCellStyle(String(data.name ?? ''));
    },
    () => {
      if (!d._newCellStyleHandoff) d.newCellStyleDraft = undefined;
    },
  );
}
/** Format... in the New Cell Style dialog (TASK 111): the trial layers Format Cells over the
 *  still-open Style dialog and writes the edits into the pending named style (never the cells).
 *  Our dialog host renders one dialog at a time, so the Style dialog is reopened with the typed
 *  name and the style draft after the Format Cells round-trip. */
export function startNewCellStyleFormat(d: Designer): void {
  d.newCellStyleDraft ??= newCellStyleSnapshot(d);
  d._newCellStyleHandoff = true;
  d._newCellStylePendingName = String(d.dialog?.data?.name ?? '');
  d.closeDialog('newCellStyleDialogTemplate', false);
  showFormatCells(d);
}
/** Reopen the Style dialog once the Format... round-trip's dialog finished. */
export function finishNewCellStyleFormat(d: Designer): void {
  if (!d._newCellStyleHandoff) return;
  d._newCellStyleHandoff = false;
  const name = d._newCellStylePendingName;
  d._newCellStylePendingName = '';
  showNewCellStyleDialog(d, name || undefined);
}
export function showFormatCells(d: Designer, tab?: string): void {
  // TASK 111: with a New Cell Style dialog open (draft set) the dialog seeds from the draft and
  // OK writes back into it (applyFormatCells routes through the draft), never to the cells.
  const draft = d.newCellStyleDraft;
  const original = buildFormatData(d, draft);
  d.showDialog(
    TemplateNames.FormatDialogTemplate ?? 'formatCellsDialog',
    original,
    (data: Record<string, unknown>) => {
      // Unvisited tabs must not overwrite a selection's existing styles or add
      // empty buttons/masks. Only edited properties participate in the command.
      // The Format dialog writes its edited binding keys into this optional array in DialogData.
      const touched = new Set<string>(
        (data.__touched as string[] | undefined) ?? [],
      );
      const changes = Object.fromEntries(
        Object.entries(data).filter(
          ([key, value]) =>
            key !== '__touched' &&
            (JSON.stringify(value) !== JSON.stringify(original[key]) ||
              touched.has(key)),
        ),
      );
      // Tabs that own a group of fields apply them all-or-nothing, like the official dialog.
      const groups: Record<string, string[]> = {
        mask: [
          'maskPattern',
          'maskPlaceholder',
          'maskExcludeLiteral',
          'maskExcludePlaceholder',
        ],
        // TASK 149 (ex/fc-padding pad-top/align-topleft-ok, official): the trial's Label group owns the
        // labelOptions write; the four Padding spinners are applied on their own (probed: a label-margin
        // edit writes labelOptions but never a cellPadding member).
        padding: [
          'labelText',
          'labelAlignment',
          'labelVisibility',
          'labelFontFamily',
          'labelFontSize',
          'labelBold',
          'labelItalic',
          'labelForeColor',
          'labelMarginTop',
          'labelMarginRight',
          'labelMarginBottom',
          'labelMarginLeft',
        ],
      };
      for (const keys of Object.values(groups)) {
        if (keys.some((key) => key in changes))
          for (const key of keys) changes[key] = data[key];
      }
      if (Object.keys(changes).length) {
        if (draft) applyFormatCells(d, changes);
        else d.runUndoable('applyFormatCells', { data: changes });
      }
      if (draft) finishNewCellStyleFormat(d);
    },
    () => {
      if (draft) finishNewCellStyleFormat(d);
    },
  );
  // Bug revealed by typing: if the format dialog template is missing, `showDialog` leaves
  // `dialog` null and this line throws (same as before this refactor); see the task report.
  d.dialog!.initialTab = tab;
  d.invalidate();
}
