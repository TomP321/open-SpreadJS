import { colorSpans } from './formula-color.ts';
import { FormulaTextBox } from './formula-text-box.ts';
import { type FormulaTextBoxState } from './formula-text-box-state.ts';

export function formulaTextBoxText(
  receiver: FormulaTextBox,
  value?: string,
): string {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as FormulaTextBoxState;
  if (!state.wb || !state.input) return '';
  if (value !== undefined) {
    if (
      state.input instanceof HTMLInputElement ||
      state.input instanceof HTMLTextAreaElement
    )
      state.input.value = value;
    else {
      const caret = state.caret(),
        focused = document.activeElement === state.input;
      state.input.textContent = value;
      if (value.startsWith('=')) state.input.replaceChildren(colorSpans(value));
      if (focused) state.setOffset(caret);
    }
  }
  return state.input instanceof HTMLInputElement ||
    state.input instanceof HTMLTextAreaElement
    ? state.input.value
    : (state.input.textContent ?? '');
}

export function formulaTextBoxPaint(
  receiver: FormulaTextBox,
  caret?: number,
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as FormulaTextBoxState;
  const input = state.input;
  if (
    !input ||
    input instanceof HTMLInputElement ||
    input instanceof HTMLTextAreaElement
  )
    return;
  const text = input.textContent ?? '';
  if (text.startsWith('=')) input.replaceChildren(colorSpans(text));
  else if (input.firstElementChild) input.textContent = text;
  if (caret !== undefined && document.activeElement === input)
    state.setOffset(caret);
}

export function formulaTextBoxSetOffset(
  receiver: FormulaTextBox,
  offset: number,
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as FormulaTextBoxState;
  const input = state.input;
  if (!input) return;
  if (
    input instanceof HTMLInputElement ||
    input instanceof HTMLTextAreaElement
  ) {
    input.setSelectionRange(offset, offset);
    return;
  }
  const walker = document.createTreeWalker(input, NodeFilter.SHOW_TEXT);
  let remaining = offset,
    node: Node | null;
  const selection = window.getSelection();
  while ((node = walker.nextNode())) {
    const length = node.textContent?.length ?? 0;
    if (remaining <= length) {
      const range = document.createRange();
      range.setStart(node, remaining);
      range.collapse(true);
      selection?.removeAllRanges();
      selection?.addRange(range);
      return;
    }
    remaining -= length;
  }
  const range = document.createRange();
  range.selectNodeContents(input);
  range.collapse(false);
  selection?.removeAllRanges();
  selection?.addRange(range);
}

export function formulaTextBoxCaret(receiver: FormulaTextBox): number {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as FormulaTextBoxState;
  const input = state.input;
  if (!input) return 0;
  if (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement)
    return input.selectionStart ?? state.text().length;
  const selection = window.getSelection();
  if (!selection?.rangeCount || !input.contains(selection.anchorNode))
    return state.text().length;
  const range = selection.getRangeAt(0).cloneRange();
  range.selectNodeContents(input);
  range.setEnd(selection.anchorNode!, selection.anchorOffset);
  return range.toString().length;
}
