import { ganttSheetState } from './state.ts';
import type { GanttSheet } from './index.ts';

export function runPaintAddNewStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, zoom: number): void {
    const r = 5.5 * zoom;
    ctx.strokeStyle = '#5a5a5a';
    ctx.lineWidth = 2 * zoom;
    for (const deg of [-90, 0, 180, 45, 135]) {
      const a = (deg * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }
  }

export function runPaintAddNewButtons(this: GanttSheet, ctx: CanvasRenderingContext2D, headerWidth: number, centerY: number, zoom: number): void {
    const state = ganttSheetState(this);
    const layout = this._columnLayout();
    ctx.fillStyle = '#6E6E6E';
    state.columnsValue.forEach((column, col) => {
      if (column.field !== 'start' && column.field !== 'finish') return;
      const edge = Math.round(headerWidth + layout.prefixSum(col + 1) * zoom) - 1;
      const cx = edge - Math.round(10.5 * zoom);
      const half = 4.5 * zoom;
      ctx.beginPath();
      ctx.moveTo(cx - half, centerY - 2 * zoom);
      ctx.lineTo(cx + half, centerY - 2 * zoom);
      ctx.lineTo(cx, centerY + 3 * zoom);
      ctx.closePath();
      ctx.fill();
    });
  }
