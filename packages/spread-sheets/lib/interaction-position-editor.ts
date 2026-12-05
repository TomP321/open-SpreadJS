import { applyInsets, parseInsets } from './features/cell-extras.ts';
import type { InteractionState } from './interaction-state.ts';
import type { Style } from './primitives.ts';

function editorTextAlign(style: Style): 'right' | 'center' | 'left' {
  if (style.hAlign === 2) return 'right';
  if (style.hAlign === 1) return 'center';
  return 'left';
}

export const interactionPositionEditorMethods = {
  positionEditor(): void {
    if (!this.editing) return;
    const { row, col, sheet } = this.editing;
    this.view.editor.style.opacity = sheet === this.view.sheet ? '1' : '0';
    const rect = this.view.cellRect(row, col),
      style = sheet.getActualStyle(row, col),
      editor = this.view.editor;
    // Style.cellPadding insets the editor exactly like the painted text (task 62).
    const insets = parseInsets(style.cellPadding);
    const box = applyInsets(rect, insets, this.view.zoom);
    const ctx = this.view.context;
    ctx.save();
    const editorFont = this.view.font(style);
    ctx.font = editorFont;
    const softLines = editor.value.split('\n');
    const measured = Math.max(
      ...softLines.map((line) => ctx.measureText(line).width),
    );
    // Trial editor sizing (task 56 probe `.probe/t56/probe-t56-editor.json`, cell 62x20):
    // inner width = max(cellWidth - 1, ceil(textWidth) + 1); inner height = max(cellHeight - 1,
    // textLines * 17) with wrapped lines counted at the box width.
    const boxWidth = style.wordWrap
      ? box.width - 1
      : Math.min(
          this.view.viewWidth - box.x,
          Math.max(box.width - 1, Math.ceil(measured) + 1),
        );
    const wrapped: string[] = [];
    if (style.wordWrap) {
      const limit = Math.max(1, boxWidth - 2 * this.view.zoom);
      for (const line of softLines) {
        let current = '';
        for (const word of line.split(' ')) {
          const candidate = current ? `${current} ${word}` : word;
          if (!current || ctx.measureText(candidate).width <= limit)
            current = candidate;
          else {
            wrapped.push(current);
            current = word;
          }
        }
        wrapped.push(current);
      }
    } else wrapped.push(...softLines);
    ctx.restore();
    const width = boxWidth;
    // TASK 159 (`.probe/t159/w51-lines.mjs`, both sides): the trial editor grows with the font's
    // NATURAL line box (line-height:normal): at the compare page's editor font (12px @ zoom .82)
    // 1/2/3 lines measure 19/28/42 inside 23/32/46 — a 14px step, not a fixed 17px. Our textarea
    // already lays its lines out with line-height:normal; only the box formula was fixed at 17px,
    // which grew 3px/line too tall for small fonts (and matched only 11pt Calibri, where the
    // natural box is 17px — the task 56 constant). Measure the real line box instead.
    const lineBox = this.editorLineBox(editorFont);
    const height = Math.max(
      box.height - this.view.zoom,
      wrapped.length * lineBox,
    );
    if (!this.editorContainer) {
      this.editorContainer = document.createElement('div');
      this.editorContainer.className = 'gc-cell-editor-container';
      this.view.root.append(this.editorContainer);
    }
    Object.assign(this.editorContainer.style, {
      display: editor.style.display,
      left: `${rect.x - 2 + this.view.viewportX}px`,
      top: `${rect.y - 2 + this.view.viewportY}px`,
      width: `${width + 4}px`,
      height: `${height + 4}px`,
      background: String(style.backColor ?? 'white'),
    });
    Object.assign(editor.style, {
      left: `${box.x + this.view.viewportX}px`,
      top: `${box.y + this.view.viewportY}px`,
      width: `${width}px`,
      height: `${height}px`,
      font: this.view.font(style),
      color: String(style.foreColor ?? '#243148'),
      caretColor: String(style.foreColor ?? '#243148'),
      background: 'transparent',
      textAlign: editorTextAlign(style),
      padding: '0px',
    });
    editor.scrollLeft = 0;
    this.renderFormulaOverlay();
  },
} satisfies ThisType<InteractionState>;
export interface InteractionPositionEditorApi {
  positionEditor(): void;
}
