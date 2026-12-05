import { type Workbook } from '../workbook.ts';
import { Events } from '../events.ts';
import { FormulaHints } from './formula-hints.ts';
import { ctext } from './control-captions.ts';
import { FormulaTextBox } from './formula-text-box.ts';
import { type FormulaTextBoxState } from './formula-text-box-state.ts';

export function formulaTextBoxWorkbook(
  receiver: FormulaTextBox,
  value?: Workbook,
): Workbook | undefined {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as FormulaTextBoxState;
  if (value === undefined) return state.wb;
  if (state.wb) {
    for (const event of [
      Events.SelectionChanged,
      Events.ActiveSheetChanged,
      Events.ValueChanged,
      Events.EditEnded,
    ])
      state.wb.unbind(event, state.bound);
    state.wb.unbind(Events.EditChange, state.editChanged);
  }
  state.wb = value;
  if (!state.input) {
    state.input =
      state.host instanceof HTMLInputElement ||
      state.host instanceof HTMLTextAreaElement
        ? state.host
        : document.createElement('div');
    if (state.input !== state.host) {
      state.input.contentEditable = 'true';
      state.input.className = 'sheetsmith-formula-input';
      state.host.replaceChildren(state.input);
    }
    state.input.setAttribute('aria-label', ctext('formulaBar', 'Formula bar'));
    state.input.setAttribute('role', 'textbox');
    state.input.spellcheck = false;
    const signal = state.abort.signal;
    state.input.addEventListener(
      'input',
      () => {
        const sheet = state.wb?.getActiveSheet(),
          input = state.input;
        if (sheet && input) {
          const value = state.text();
          const caret = state.caret();
          if (!sheet.isEditing()) sheet.startEdit(false, value);
          const editor = sheet._view()?.editor;
          if (editor && sheet.isEditing()) {
            sheet
              ._view()
              ?.interaction.updateFromFormulaBar(value, input, caret);
            input.focus();
          }
          state.paint(document.activeElement === input ? caret : undefined);
        }
        state.showSuggestions();
      },
      { signal },
    );
    // The union of DOM host types selects the generic Event overload; keydown/keyup carry KeyboardEvent.
    state.input.addEventListener(
      'keydown',
      (event) => state.key(event as KeyboardEvent),
      { signal },
    );
    state.input.addEventListener('click', () => state.showSuggestions(), {
      signal,
    });
    state.input.addEventListener(
      'keyup',
      (event) => {
        if (
          ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(
            (event as KeyboardEvent).key,
          )
        )
          state.showSuggestions();
      },
      { signal },
    );
    state.input.addEventListener(
      'blur',
      () => {
        setTimeout(() => {
          if (document.activeElement !== state.input) state.hints?.close();
        }, 100);
      },
      { signal },
    );
  }
  state.hints?.close();
  state.hints = new FormulaHints(
    value,
    state.input,
    (start, end, replacement) => {
      const text = state.text();
      state.text(text.slice(0, start) + replacement + text.slice(end));
      state.input?.dispatchEvent(new Event('input', { bubbles: true }));
      state.input?.focus();
    },
    () => [...state.descriptions.values()],
  );
  for (const event of [
    Events.SelectionChanged,
    Events.ActiveSheetChanged,
    Events.ValueChanged,
    Events.EditEnded,
  ])
    state.wb.bind(event, state.bound);
  state.wb.bind(Events.EditChange, state.editChanged);
  state.refresh();
  return value;
}
