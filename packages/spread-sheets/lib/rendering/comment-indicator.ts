import { canvasColor as resolveColor } from '../colors.ts';
import { type Rect } from '../rendering-geometry.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function drawCommentIndicator(renderer: WorkbookRenderer, ctx: CanvasRenderingContext2D, row: number, col: number, rect: Rect): void {
    const sheet = renderer.sheet!;
    const thread = sheet.threadedComments.get(row, col);
    if (thread) {
      // Official threaded marker: purple square near the top-right corner; a check hook marks resolved threads.
      const size = 7;
      const x = Math.round(rect.x + rect.width - size - 3);
      const y = Math.round(rect.y);
      ctx.save();
      ctx.fillStyle = '#bd67c9';
      ctx.fillRect(x, y, size, size);
      if (thread.resolved()) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + 1, y + 4);
        ctx.lineTo(x + 3, y + 6);
        ctx.lineTo(x + 6.5, y + 1.5);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    const comment = sheet.comments.get(row, col);
    if (!comment) return;
    const size = Number(comment.indicatorSize()) || 6;
    ctx.save();
    ctx.fillStyle = resolveColor(String(comment.indicatorColor() ?? 'red'));
    ctx.beginPath();
    ctx.moveTo(rect.x + rect.width - size, rect.y);
    ctx.lineTo(rect.x + rect.width - 1, rect.y);
    ctx.lineTo(rect.x + rect.width - 1, rect.y + size - 1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}
