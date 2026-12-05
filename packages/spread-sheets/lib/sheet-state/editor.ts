import type { Worksheet } from '../worksheet.ts';
import { GC } from '../generated/enums.ts';

const EditorStatus = GC.Spread.Sheets.EditorStatus;

/** `editorStatus`/`startEdit`/`setEditorStatus`/`endEdit`/`isEditing`, trial-verified. */
export function editorStatus(sheet: Worksheet): number {
  return sheet.editorStatusValue ?? EditorStatus.ready;
}
export function startEdit(sheet: Worksheet): void {
  sheet.editorStatusValue = EditorStatus.enter;
}
export function setEditorStatus(sheet: Worksheet, status: number): void {
  sheet.editorStatusValue = status;
}
export function endEdit(
  sheet: Worksheet,
  _ignoreValueChange?: boolean,
): boolean {
  sheet.editorStatusValue = EditorStatus.ready;
  return true;
}
export function isEditing(sheet: Worksheet): boolean {
  return editorStatus(sheet) !== EditorStatus.ready;
}
