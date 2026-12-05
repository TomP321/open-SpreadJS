import type { GanttSheet } from './index.ts';
import {
  GANTT_DEFAULT_ROW_HEIGHT,
  type GanttChartTask,
} from '../view/chart.ts';
import {
  barGeometry,
  drawArrowPath,
  GANTT_ARROW_COLOR,
} from '../view/arrows.ts';

export function paintLinkPreview(
  this: GanttSheet,
  ctx: CanvasRenderingContext2D,
  tasks: GanttChartTask[],
  headerHeight: number,
  rowHeight: number,
  scrollY: number,
): void {
  // Link-creation preview: a connector from the source bar's finish edge to the pointer.
  if (this._chartPreview) {
    const preview = this._chartPreview;
    const item = tasks.find((entry) => entry.task === preview.task);
    if (item) {
      const geometry = this._chartLayout!.geometry;
      const geo = barGeometry(
        preview.task,
        headerHeight + item.row * rowHeight - scrollY,
        rowHeight,
        geometry.dateToX,
      );
      if (geo) {
        const ax = geo.right + 1;
        const ay = geo.midY;
        const down = preview.y >= ay;
        drawArrowPath(
          ctx,
          [
            { x: ax, y: ay },
            { x: preview.x, y: ay },
            { x: preview.x, y: preview.y },
          ],
          { x: preview.x, y: preview.y, dir: down ? 'down' : 'up' },
          rowHeight / GANTT_DEFAULT_ROW_HEIGHT,
          GANTT_ARROW_COLOR,
        );
        ctx.save();
        ctx.strokeStyle = GANTT_ARROW_COLOR;
        ctx.lineWidth = 1;
        ctx.strokeRect(
          geo.left - 1.5,
          geo.top - 1.5,
          geo.right - geo.left + 3,
          Math.max(3, geo.bottom - geo.top + 3),
        );
        ctx.restore();
      }
    }
  }
}
