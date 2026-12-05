import { type Rect } from '../rendering-geometry.ts';
import type { WorkbookRenderer } from '../rendering.ts';

/**
 * A list validator with an in-cell dropdown on a cell the user is looking at
 * (the active cell or the cell being edited — TASK 108 probe: the trial keeps
 * the arrow up whenever the cell is selected, not only during edit).
 */
export function hasValidationDropdown(
  sheet: { getDataValidator(row: number, col: number): unknown },
  row: number,
  col: number,
): boolean {
  // The public validator getter returns unknown; optional methods support custom validators.
  const validator = sheet.getDataValidator(row, col) as {
    type?: () => number;
    inCellDropdown?: () => boolean;
  } | null;
  if (!validator) return false;
  return (
    (typeof validator.type === 'function' ? validator.type() : 0) === 3 &&
    (typeof validator.inCellDropdown !== 'function' ||
      !!validator.inCellDropdown())
  );
}

/** The arrow button inside a cell rect (the paint and the click hit-test share this box). */
export function validationDropdownRect(rect: Rect): Rect {
  const width = Math.min(18, rect.width);
  return {
    x: rect.x + rect.width - width,
    y: rect.y,
    width,
    height: rect.height - 1,
  };
}

export function drawValidationUI(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
  row: number,
  col: number,
  value: unknown,
  rect: Rect,
): void {
  const sheet = renderer.sheet!;
  // The public validator getter returns unknown; optional methods support custom validators.
  const validator = sheet.getDataValidator(row, col) as {
    type?: () => number;
    inCellDropdown?: () => boolean;
    highlightStyle?: () => { type?: number; color?: string; position?: number };
  } | null;
  if (!validator) return;
  const type = typeof validator.type === 'function' ? validator.type() : 0;
  const editing = renderer.interaction.editingAt(row, col);
  // TASK 108 (official probe): the arrow paints on the active cell at rest, too.
  const active =
    row === sheet.getActiveRowIndex() && col === sheet.getActiveColumnIndex();
  if (
    (editing || active) &&
    type === 3 &&
    (typeof validator.inCellDropdown !== 'function' ||
      validator.inCellDropdown())
  ) {
    const width = Math.min(18, rect.width);
    ctx.save();
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(rect.x + rect.width - width, rect.y, width, rect.height - 1);
    ctx.strokeStyle = '#ababab';
    ctx.strokeRect(
      rect.x + rect.width - width + 0.5,
      rect.y + 0.5,
      width - 1,
      rect.height - 2,
    );
    ctx.fillStyle = 'black';
    const cx = rect.x + rect.width - width / 2,
      cy = rect.y + rect.height / 2;
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy - 2);
    ctx.lineTo(cx + 4, cy - 2);
    ctx.lineTo(cx, cy + 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  if (
    renderer.workbook.options.highlightInvalidData &&
    value != null &&
    typeof sheet.isValid === 'function' &&
    !sheet.isValid(row, col, value)
  ) {
    const style =
      typeof validator.highlightStyle === 'function'
        ? validator.highlightStyle()
        : undefined;
    renderer.drawValidationHighlight(ctx, style ?? {}, rect);
  }
}
