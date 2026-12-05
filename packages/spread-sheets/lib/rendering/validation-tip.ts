import type { WorkbookRenderer } from '../rendering.ts';

/**
 * TASK 108 (official probe): the input-message hint of the selected cell is painted on the
 * canvas — a small pale-yellow note below the cell, left edge at the cell centre, bold title
 * line plus the message; it follows scroll/zoom for free and covers the cells underneath.
 */
export function drawValidationTip(renderer: WorkbookRenderer): void {
  const sheet = renderer.sheet;
  if (!sheet) return;
  const row = sheet.getActiveRowIndex(),
    col = sheet.getActiveColumnIndex();
  if (row < 0 || col < 0) return;
  if (renderer.interaction?.editingAt(row, col)) return; // official: no tip while the cell is being edited
  // Worksheet returns unknown for validator extensions; keep their optional message hooks.
  const validator = sheet.getDataValidator(row, col) as {
    showInputMessage?: () => boolean;
    inputTitle?: () => string;
    inputMessage?: () => string;
  } | null;
  if (!validator) return;
  if (
    typeof validator.showInputMessage === 'function' &&
    !validator.showInputMessage()
  )
    return;
  const message = String(validator.inputMessage?.() ?? '');
  if (!message) return;
  const title = String(validator.inputTitle?.() ?? '');
  const zoom = renderer.zoom;
  const rect = renderer.cellRect(row, col);
  const ctx = renderer.context;
  const lines: { text: string; bold: boolean }[] = [];
  if (title) lines.push({ text: title, bold: true });
  lines.push({ text: message, bold: false });
  const padX = 5 * zoom,
    padY = 3 * zoom,
    lineH = 15 * zoom;
  ctx.save();
  ctx.font = `${12 * zoom}px Calibri, 'Segoe UI', Arial, sans-serif`;
  let width = 0;
  for (const line of lines)
    width = Math.max(width, ctx.measureText(line.text).width);
  const boxWidth = Math.ceil(width) + padX * 2,
    boxHeight = lines.length * lineH + padY * 2;
  const x = Math.round(rect.x + rect.width / 2),
    y = Math.round(rect.y + rect.height + 2);
  ctx.fillStyle = '#ffffe1';
  ctx.fillRect(x, y, boxWidth, boxHeight);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, boxWidth - 1, boxHeight - 1);
  ctx.fillStyle = '#000';
  let top = y + padY;
  for (const line of lines) {
    ctx.font = `${line.bold ? 'bold ' : ''}${12 * zoom}px Calibri, 'Segoe UI', Arial, sans-serif`;
    ctx.fillText(line.text, x + padX, top + 11 * zoom);
    top += lineH;
  }
  ctx.restore();
}
