import type { InteractionState } from './interaction-state.ts';
import { cellDecimalSeparator } from './interaction-edit-utils.ts';
export function handleEditingKey(
  this: InteractionState,
  event: KeyboardEvent,
): void {
  if (event.key === 'Escape') {
    event.preventDefault();
    this.endEdit(true);
    return;
  }
  if (this.hints.key(event)) return;
  if (event.key === 'F2') {
    event.preventDefault();
    this.editing!.enter = !this.editing!.enter;
    this.pointReference = undefined;
    return;
  }
  /* TASK 157 item 3 (`.probe/t157/k23-f4.mjs`, 19.2.5 trial, real keyboard, both the
   * double-click editor and the API `startEdit` route): F4 while editing does NOT cycle the
   * reference — the editor keeps `=B2` through four presses and the commit stores `B2`
   * relative. F4 on an idle cell is inert too. Excel's $-toggle is not implemented by the
   * trial, so neither do we; the official command `changeFormulaReference` stays a no-op
   * (its constant already answers `undefined` for every option shape, matching the trial). */
  /* TASK 114 (it-IT): the numeric keypad's point key (key 'Decimal', code 'NumpadDecimal')
   * inserts the culture's decimal separator — ',' like Excel with an Italian locale — instead
   * of the '.' the layout would produce. */
  if (
    (event.key === 'Decimal' || event.code === 'NumpadDecimal') &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    cellDecimalSeparator() !== '.'
  ) {
    event.preventDefault();
    const editor = this.view.editor;
    editor.setRangeText(
      cellDecimalSeparator(),
      editor.selectionStart,
      editor.selectionEnd,
      'end',
    );
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }
  const directions: Record<string, number[]> = {
    ArrowLeft: [0, -1],
    ArrowRight: [0, 1],
    ArrowUp: [-1, 0],
    ArrowDown: [1, 0],
  };
  const direction = directions[event.key];
  if (direction && this.editing!.enter && this.canPoint()) {
    event.preventDefault();
    const previous = this.pointReference;
    const base = previous?.last ?? {
      row: this.editing!.row,
      col: this.editing!.col,
    };
    const sheet = this.view.sheet!;
    const next = {
      row: Math.max(
        0,
        Math.min(sheet.getRowCount() - 1, base.row + direction[0]),
      ),
      col: Math.max(
        0,
        Math.min(sheet.getColumnCount() - 1, base.col + direction[1]),
      ),
    };
    this.pointAt(event.shiftKey && previous ? previous.anchor : next, next);
    return;
  }
  switch (true) {
    case event.key === 'Escape':
      event.preventDefault();
      this.endEdit(true);
      break;
    case (event.key === 'Enter' &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey) ||
      event.key === 'Tab': {
      // TASK 138 (`e-ctrl-enter-fill`/`e-ctrl-enter-commit`, Windows): Ctrl/Cmd+Enter while editing
      // is a NO-OP on the trial — the editor stays open with its text, nothing is committed and
      // no fill happens (only a later plain Enter commits and moves down one row).
      event.preventDefault();
      let rowDelta = 0,
        colDelta = 0;
      if (event.key === 'Enter') rowDelta = event.shiftKey ? -1 : 1;
      if (event.key === 'Tab') colDelta = event.shiftKey ? -1 : 1;
      if (this.endEdit() && !this.moveActiveInBlock(rowDelta, colDelta))
        this.navigate(rowDelta, colDelta);
      break;
    }
    case event.key === 'Enter' && event.altKey: {
      // The trial editor grows with the newline (its DIV reflows; a click on the cell below then lands
      // INSIDE the editor — ui.mjs s12, TASK 159). Re-run the TASK 56 sizing after the insert.
      event.preventDefault();
      const editor = this.view.editor;
      editor.setRangeText(
        '\n',
        editor.selectionStart,
        editor.selectionEnd,
        'end',
      );
      this.positionEditor();
      break;
    }
    case event.key === 'Enter' &&
      event.ctrlKey &&
      !event.metaKey &&
      event.shiftKey: {
      // TASK 161 (probe `.probe/t161/s11*.mjs`, trial with navigator.platform Win32 AND MacIntel): the
      // literal Ctrl+Shift+Enter commits the editor, keeps the active cell and writes the same entry
      // into every cell of the selection as ONE undo step (`editCell`); formulas are copied verbatim.
      event.preventDefault();
      this.commitFillSelection();
      break;
    }
    case event.key === 'Enter' && event.ctrlKey && !event.metaKey: {
      // TASK 159/161 (probes `.probe/t159/w19-enterkeys.mjs`, `.probe/t161/s11*.mjs`; supervisor re-probe
      // 2026-12-02): the trial's editor handles the LITERAL Ctrl+Enter like Alt+Enter — the line break
      // lands in the text ('abc' Ctrl+Enter 'def' Enter commits "abc\ndef"), it neither commits nor
      // fills, and the editor grows by one line. Cmd+Enter stays inert ('abc' Cmd+Enter 'def' -> "abcdef").
      event.preventDefault();
      const editor = this.view.editor;
      editor.setRangeText(
        '\n',
        editor.selectionStart,
        editor.selectionEnd,
        'end',
      );
      editor.dispatchEvent(new Event('input', { bubbles: true }));
      this.positionEditor();
      break;
    }
  }
  return;
}
