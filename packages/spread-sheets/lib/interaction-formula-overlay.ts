import { colorFormula, parseReference } from './features/formula-color.ts';
import type { Cell } from './interaction-types.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionFormulaOverlayMethods = {
  renderFormulaOverlay(): void {
    this.formulaLayer?.remove();
    this.formulaLayer = undefined;
    for (const layer of this.referenceLayers) layer.remove();
    this.referenceLayers = [];
    const editor = this.view.editor,
      edit = this.editing,
      text = editor.value;
    const foreColor = String(
      edit
        ? (edit.sheet.getActualStyle(edit.row, edit.col).foreColor ?? '#243148')
        : '#243148',
    );
    if (!edit || !text.startsWith('=')) {
      editor.style.color = foreColor;
      return;
    }
    if (edit.sheet !== this.view.sheet) {
      editor.style.color = foreColor;
      const point = this.pointReference;
      if (
        point &&
        point.anchor.row >= 0 &&
        point.anchor.col >= 0 &&
        point.last.row >= 0 &&
        point.last.col >= 0
      )
        this.drawReference(point.anchor, point.last, '#0000ff');
      return;
    }
    const sheet = edit.sheet,
      wb = this.view.workbook;
    const { segments, references } = colorFormula(text);
    const layer = document.createElement('div');
    layer.className = 'sheetsmith-formula-color';
    Object.assign(layer.style, {
      position: 'absolute',
      zIndex: '4',
      boxSizing: 'border-box',
      overflow: 'hidden',
      whiteSpace: 'pre-wrap',
      pointerEvents: 'none',
      left: editor.style.left,
      top: editor.style.top,
      width: editor.style.width,
      height: editor.style.height,
      font: editor.style.font,
      textAlign: editor.style.textAlign,
      background: 'transparent',
      color: foreColor,
    });
    for (const segment of segments) {
      const span = document.createElement('span');
      span.textContent = segment.text;
      if (segment.color) span.style.color = segment.color;
      layer.append(span);
    }
    this.view.root.append(layer);
    this.formulaLayer = layer;
    editor.style.color = 'transparent';
    const point = this.pointReference;
    for (const reference of references) {
      let bounds = reference.col1 >= 0 ? reference : undefined;
      if (!bounds && /^[A-Za-z_][A-Za-z0-9_.]*$/.test(reference.text)) {
        // a defined name resolves through the model
        const name =
          sheet.getCustomName(reference.text) ??
          wb.getCustomName(reference.text);
        const expression = name ? String(name.getExpression?.() ?? '') : '';
        const parsed = parseReference(expression.replace(/^=/, ''));
        if (parsed) bounds = { ...reference, ...parsed };
      }
      if (!bounds || (bounds.sheetName && bounds.sheetName !== sheet.name()))
        continue;
      if (
        bounds.row1 >= 0 &&
        bounds.col1 >= 0 &&
        bounds.row2 < sheet.getRowCount() &&
        bounds.col2 < sheet.getColumnCount()
      ) {
        // A reference created by the latest point gesture stays dashed until the text changes again.
        const dashed =
          !!point &&
          point.start === reference.start &&
          point.end === reference.start + reference.text.length;
        this.drawReference(
          { row: bounds.row1, col: bounds.col1 },
          { row: bounds.row2, col: bounds.col2 },
          reference.color,
          !dashed,
        );
      }
    }
  },
  drawReference(first: Cell, last: Cell, color: string, solid = false): void {
    const a = this.view.cellRect(
        Math.min(first.row, last.row),
        Math.min(first.col, last.col),
      ),
      b = this.view.cellRect(
        Math.max(first.row, last.row),
        Math.max(first.col, last.col),
      );
    const line = (direction: 'right' | 'bottom') =>
      solid
        ? `linear-gradient(${color}, ${color})`
        : `repeating-linear-gradient(to ${direction}, ${color} 0 6px, transparent 6px 12px)`;
    const border = document.createElement('div');
    Object.assign(border.style, {
      position: 'absolute',
      pointerEvents: 'none',
      zIndex: '3',
      boxSizing: 'border-box',
      backgroundImage: `${line('right')}, ${line('right')}, ${line('bottom')}, ${line('bottom')}, linear-gradient(${color}1a, ${color}1a)`,
      backgroundSize:
        '100% 2px, 100% 2px, 2px 100%, 2px 100%, calc(100% - 4px) calc(100% - 4px)',
      backgroundPosition: '1px 0, bottom left, left -1px, right -2px, 2px 2px',
      backgroundRepeat: 'no-repeat',
      left: `${a.x - 1 + this.view.viewportX}px`,
      top: `${a.y - 1 + this.view.viewportY}px`,
      width: `${b.x + b.width - a.x + 1}px`,
      height: `${b.y + b.height - a.y + 1}px`,
    });
    const corners: ['left' | 'right', 'top' | 'bottom'][] = [
      ['left', 'top'],
      ['right', 'top'],
      ['left', 'bottom'],
      ['right', 'bottom'],
    ];
    for (const [horizontal, vertical] of corners) {
      const handle = document.createElement('div');
      Object.assign(handle.style, {
        position: 'absolute',
        width: '5px',
        height: '5px',
        background: color,
        [horizontal]: '-1px',
        [vertical]: '-1px',
      });
      border.append(handle);
    }
    this.view.root.append(border);
    this.referenceLayers.push(border);
  },
} satisfies ThisType<InteractionState>;
