import type { InteractionState } from './interaction-state.ts';
import type { MaskOptions } from './features/input-mask.ts';
import { applyMaskInfo } from './features/input-mask.ts';
import { Events } from './events.ts';
export function bindEditor(
  this: InteractionState,
  editor: HTMLTextAreaElement,
  signal: AbortSignal,
): void {
  editor.addEventListener(
    'input',
    () => {
      const active = this.editing;
      this.pointReference = undefined;
      // The open style property record stores the input-mask configuration.
      const mask = active?.sheet.getActualStyle(active.row, active.col).mask as
        MaskOptions | undefined;
      if (mask?.pattern) {
        // Re-mask from the typed characters only: padding placeholders would otherwise fill slots
        // ahead of the next keystroke (and a removed literal simply comes back).
        const placeholderChar = mask.placeholder || '_';
        const stripped = editor.value
          .split('')
          .filter((ch) => ch !== placeholderChar)
          .join('');
        const info = applyMaskInfo(stripped, mask, true);
        editor.value = info.value;
        let caret = info.caret;
        while (
          caret < info.value.length &&
          info.value[caret] !== placeholderChar &&
          !/[0-9a-zA-Z]/.test(info.value[caret])
        )
          caret++;
        editor.setSelectionRange(caret, caret);
      }
      this.positionEditor();
      this.hints.update(editor.value, editor.selectionStart);
      const edit = this.editing;
      if (edit)
        edit.sheet._emit(Events.EditChange, {
          sheet: edit.sheet,
          sheetName: edit.sheet.name(),
          row: edit.row,
          col: edit.col,
          editingText: editor.value,
        });
    },
    { signal },
  );
  const updateHintCaret = () => {
    if (this.editing) this.hints.update(editor.value, editor.selectionStart);
  };
  editor.addEventListener('click', updateHintCaret, { signal });
  editor.addEventListener(
    'keyup',
    (event) => {
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key))
        updateHintCaret();
    },
    { signal },
  );
}
