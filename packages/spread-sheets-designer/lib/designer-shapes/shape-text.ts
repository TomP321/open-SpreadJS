import type { DesignerApi as Designer } from '../designer-api.ts';
import { selectedShapes as insertSelectedShapes } from '../commands/insert.ts';

/** Inline text editing of a shape: a contentEditable overlay positioned over it. */
export function beginShapeTextEdit(d: Designer): void {
  const shape = insertSelectedShapes(d)[0];
  // TASK 81: only text-bearing shapes edit inline (trial: PictureShape/CameraShape carry no text
  // accessor, and a group handle carries none either).
  if (
    !shape ||
    typeof shape.text !== 'function' ||
    typeof shape.lockText !== 'function' ||
    shape.lockText()
  )
    return;
  const host = d.sheetHost;
  // TASK 158 (battery `shape_text`): the floating host element is the editor's frame — it already
  // carries the header offset, scroll and zoom (the trial opens its editor over the shape).
  const objectElement = shape.getHost()[0];
  const hostBox = host.getBoundingClientRect();
  const box = objectElement
    ? objectElement.getBoundingClientRect()
    : {
        left: hostBox.left + Number(shape.x?.() ?? 0),
        top: hostBox.top + Number(shape.y?.() ?? 0),
        width: Number(shape.width?.() ?? 120),
        height: Number(shape.height?.() ?? 60),
      };
  const editor = document.createElement('div');
  editor.className = 'sheetsmith-shape-text-editor';
  editor.contentEditable = 'true';
  editor.style.cssText = `position:absolute;left:${box.left - hostBox.left}px;top:${box.top - hostBox.top}px;width:${box.width}px;height:${box.height}px;z-index:900;display:flex;align-items:center;justify-content:center;text-align:center;outline:1px solid #4472c4;background:transparent;font:12px Calibri,sans-serif`;
  editor.textContent = String(shape.text() ?? '');
  host.appendChild(editor);
  editor.focus();
  document.getSelection()?.selectAllChildren(editor);
  d._editingShapeName = String(shape.name());
  const commit = (): void => {
    const text = editor.textContent ?? '';
    editor.remove();
    d._editingShapeName = null;
    d.runUndoable('applyShapeText', { data: { text } });
  };
  editor.addEventListener('blur', commit);
  editor.addEventListener('keydown', (event) => {
    // TASK 158 (`shape_text`): the trial KEEPS the typed text when the editor is closed with
    // Escape, so the commit has to run there too (only the editor node is removed by hand).
    if (event.key === 'Escape') {
      event.preventDefault();
      editor.removeEventListener('blur', commit);
      commit();
    }
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      editor.blur();
    }
  });
  d.invalidate();
}
