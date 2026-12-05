import { insertReference, referenceAllowed } from './features/formula-point.ts';
import type { Cell } from './interaction-types.ts';
import { columnLabel } from './rendering.ts';
import { Events } from './events.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionFormulaPointMethods = {
  canPoint(): boolean {
    const editor = this.view.editor,
      point = this.pointReference;
    return (
      !!this.editing &&
      (referenceAllowed(editor.value, editor.selectionStart) ||
        (!!point &&
          editor.selectionStart === point.end &&
          editor.selectionEnd === point.end))
    );
  },
  pointAt(anchor: Cell, last: Cell, append = false): void {
    const editor = this.view.editor,
      previous = this.pointReference;
    let start = previous && !append ? previous.start : editor.selectionStart;
    let end = previous && !append ? previous.end : editor.selectionEnd;
    const address = (cell: Cell): string => {
      if (cell.row < 0) return columnLabel(cell.col);
      if (cell.col < 0) return String(cell.row + 1);
      return `${columnLabel(cell.col)}${cell.row + 1}`;
    };
    const first = address(anchor),
      second = address(last);
    const addressText =
      anchor.row < 0 || anchor.col < 0 || first !== second
        ? `${first}:${second}`
        : first;
    const target = this.view.sheet!,
      source = this.editing!.sheet,
      name = target.name();
    let sheetPrefix = '';
    if (target !== source)
      sheetPrefix = `${/^[A-Za-z_][A-Za-z0-9_.]*$/.test(name) ? name : "'" + name.replaceAll("'", "''") + "'"}!`;
    const reference = sheetPrefix + addressText;
    const prefix = append ? ',' : '';
    editor.value = insertReference(
      editor.value,
      start,
      end,
      prefix + reference,
    );
    start += prefix.length;
    end = start + reference.length;
    this.pointReference = { start, end, anchor, last };
    editor.setSelectionRange(end, end);
    this.positionEditor();
    this.hints.update(editor.value, end);
    const edit = this.editing!;
    edit.sheet._emit(Events.EditChange, {
      sheet: edit.sheet,
      sheetName: edit.sheet.name(),
      row: edit.row,
      col: edit.col,
      editingText: editor.value,
    });
  },
} satisfies ThisType<InteractionState>;
