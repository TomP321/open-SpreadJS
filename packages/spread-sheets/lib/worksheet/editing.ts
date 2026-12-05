import type { Worksheet } from '../worksheet.ts';
import { GC } from '../generated/enums.ts';

const { EditorStatus } = GC.Spread.Sheets;

export function startWorksheetEdit(
  sheet: Worksheet,
  selectAll: boolean,
  defaultText?: string,
): void {
  const view = sheet._view();
  if (view) {
    // A cancelled EditStarting (or a non-editable cell) leaves the editor closed; the trial
    // then keeps `isEditing()` false, so only report the enter status when editing began.
    view.interaction.startEdit(selectAll, defaultText);
    if (view.interaction.isEditing)
      sheet.editorStatusValue = EditorStatus.enter;
  } else sheet.editorStatusValue = EditorStatus.enter;
}

export function endWorksheetEdit(
  sheet: Worksheet,
  ignoreValueChange: boolean,
): boolean {
  const result = sheet._view()?.interaction.endEdit(ignoreValueChange) ?? true;
  sheet.editorStatusValue = EditorStatus.ready;
  return result;
}
