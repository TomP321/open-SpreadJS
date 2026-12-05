import type { CellRect } from './cell-type-context.ts';

export function createCellEditor(): HTMLElement {
  const div = document.createElement('div');
  div.contentEditable = 'true';
  div.className = '';
  return div;
}

export function setCellEditorValue(
  editorContext: HTMLElement,
  value: unknown,
): void {
  // Custom editors may expose input-like members even on a generic HTMLElement.
  (editorContext as HTMLInputElement).value =
    value == null ? '' : String(value);
  if (editorContext.isContentEditable)
    editorContext.textContent = value == null ? '' : String(value);
}

export function sizeCellEditor(
  editorContext: HTMLElement,
  editorBounds: CellRect,
): void {
  Object.assign(editorContext.style, {
    left: `${editorBounds.x}px`,
    top: `${editorBounds.y}px`,
    width: `${editorBounds.width}px`,
    height: `${editorBounds.height}px`,
  });
}
