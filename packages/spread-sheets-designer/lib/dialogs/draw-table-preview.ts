import { type PreviewTheme, cellPaint } from './table-preview-paint.ts';
import { PREVIEW_COLUMNS, PREVIEW_ROWS } from './table-preview-grid.ts';

/**
 * Draws the trial's mini table: `width`/`height` cells of hairline "text" dashes,
 * with the styled elements' fill, border and bold dashes on top. Own vector art.
 */
export function drawTablePreview(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  theme: PreviewTheme,
  selected?: string,
): void {
  const scale =
    typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  const context = canvas.getContext('2d');
  if (!context) return;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.clearRect(0, 0, width, height);
  const cellWidth = width / PREVIEW_COLUMNS;
  const cellHeight = height / PREVIEW_ROWS;
  for (let row = 0; row < PREVIEW_ROWS; row++) {
    for (let col = 0; col < PREVIEW_COLUMNS; col++) {
      const x = col * cellWidth,
        y = row * cellHeight;
      const paint = cellPaint(theme, row, col, selected);
      if (paint?.backColor) {
        context.fillStyle = paint.backColor;
        context.fillRect(x + 0.5, y + 0.5, cellWidth - 1, cellHeight - 1);
      }
      // The dash glyph ("text"): 4 dashes, bold when the element's font is bold.
      const dashColor =
        paint?.foreColor ??
        (paint?.backColor ? 'rgba(255,255,255,0.85)' : '#4d4d4d');
      const thickness = paint?.bold ? 2 : 1;
      context.fillStyle = dashColor;
      const dashWidth = cellWidth * 0.26;
      const gap = (cellWidth - dashWidth * 2) / 3;
      for (let index = 0; index < 2; index++) {
        context.fillRect(
          Math.round(x + gap + index * (dashWidth + gap)),
          Math.round(y + cellHeight / 2 - thickness / 2),
          Math.round(dashWidth),
          thickness,
        );
      }
      if (!paint) continue;
      context.strokeStyle = paint.backColor ?? '#9e9e9e';
      context.lineWidth = 1;
      const edge = (key: 'left' | 'right' | 'top' | 'bottom'): void => {
        const border = paint.borders[key];
        if (!border || border.style === 0) return;
        context.strokeStyle = border.color ?? '#000000';
        context.lineWidth = border.style > 2 ? 2 : 1;
        context.beginPath();
        if (key === 'left') {
          context.moveTo(x + 0.5, y);
          context.lineTo(x + 0.5, y + cellHeight);
        }
        if (key === 'right') {
          context.moveTo(x + cellWidth - 0.5, y);
          context.lineTo(x + cellWidth - 0.5, y + cellHeight);
        }
        if (key === 'top') {
          context.moveTo(x, y + 0.5);
          context.lineTo(x + cellWidth, y + 0.5);
        }
        if (key === 'bottom') {
          context.moveTo(x, y + cellHeight - 0.5);
          context.lineTo(x + cellWidth, y + cellHeight - 0.5);
        }
        context.stroke();
      };
      edge('top');
      edge('bottom');
      edge('left');
      edge('right');
    }
  }
}
