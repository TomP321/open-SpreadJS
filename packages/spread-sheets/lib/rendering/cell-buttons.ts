import {
  applyInsets,
  layoutButtons,
  parseInsets,
  visibleButtons,
  type ButtonRect,
} from '../features/cell-extras.ts';
import type { WorkbookRenderer } from '../rendering.ts';
import { asRecord } from '../object-access.ts';

export function cellButtons(
  renderer: WorkbookRenderer,
  row: number,
  col: number,
): ButtonRect[] {
  const s = renderer.sheet;
  if (!s) return [];
  const style = renderer.style(row, col);
  if (!Array.isArray(style.cellButtons) || !style.cellButtons.length) return [];
  const span = s.getSpan(row, col);
  const rect = renderer.cellRect(row, col);
  const content = applyInsets(
    rect,
    parseInsets(style.cellPadding),
    renderer.zoom,
  );
  const buttons = visibleButtons(asRecord(style), {
    active:
      !span &&
      s.getActiveRowIndex() === row &&
      s.getActiveColumnIndex() === col,
    editing: !!renderer.interaction && renderer.interaction.editingAt(row, col),
  });
  return buttons.length
    ? layoutButtons(buttons, content, renderer.font(style), renderer.zoom)
    : [];
}
