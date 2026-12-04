import { getPrintLines } from '../print-doc.ts';
import type { Worksheet } from '../worksheet.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function _paintPrintLines(renderer: WorkbookRenderer, ctx: CanvasRenderingContext2D, s: Worksheet, right: number, bottom: number): void {
    const lines = getPrintLines(s);
    if (!lines.rows.length && !lines.cols.length) return;
    const z = renderer.zoom;
    const rows = s._rowLayout(), cols = s._columnLayout();
    ctx.save();
    ctx.strokeStyle = '#a0a0a0';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    for (const row of lines.rows) {
      const y = Math.round(renderer.headerHeight + rows.prefixSum(row) * z) + 0.5;
      ctx.moveTo(renderer.headerWidth, y);
      ctx.lineTo(Math.max(renderer.headerWidth, right), y);
    }
    for (const col of lines.cols) {
      const x = Math.round(renderer.headerWidth + cols.prefixSum(col) * z) + 0.5;
      ctx.moveTo(x, renderer.headerHeight);
      ctx.lineTo(x, Math.max(renderer.headerHeight, bottom));
    }
    ctx.stroke();
    ctx.restore();
}
