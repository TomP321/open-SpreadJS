import type { GanttChartDrawOptions } from './chart-options.ts';
import { GANTT_COLORS } from './chart-constants.ts';

export function drawChartGridlines(
  ctx: CanvasRenderingContext2D,
  options: GanttChartDrawOptions,
  x: number,
  width: number,
  rowHeight: number,
  scrollY: number,
  bodyTop: number,
  bodyBottom: number,
  rowsEnd: number,
  dateToX: (date: Date) => number,
): void {
  const bodyLine = (px: number, color: string, dashed: boolean): void => {
    if (px < x - 1 || px > x + width + 1) return;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    if (dashed) ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(px + 0.5, bodyTop);
    ctx.lineTo(px + 0.5, rowsEnd);
    ctx.stroke();
    if (dashed) ctx.setLineDash([]);
  };

  // --- configured gridlines ---------------------------------------------------
  // Trial finding: in a GanttSheet chart none of the project-start/finish/tier gridlines paint
  // with the default styles; only the current-date line and (when styled) the row lines show.
  const gridlines = options.gridlines;
  const rowLines = gridlines?.ganttRows;
  if (rowLines && rowLines.lineColor && rowLines.lineColor !== 'transparent') {
    for (let row = 0; row < options.rowCount; row++) {
      const py =
        Math.round(options.rowsTop + (row + 1) * rowHeight - scrollY) + 0.5;
      if (py < bodyTop || py > bodyBottom) continue;
      ctx.strokeStyle = rowLines.lineColor;
      ctx.lineWidth = 1;
      if (rowLines.lineType === 4) ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(x, py);
      ctx.lineTo(x + width, py);
      ctx.stroke();
      if (rowLines.lineType === 4) ctx.setLineDash([]);
    }
  }
  if (
    options.currentDate &&
    (!gridlines ||
      (gridlines.currentDate.lineColor && gridlines.currentDate.lineType !== 0))
  ) {
    bodyLine(
      dateToX(options.currentDate),
      gridlines?.currentDate.lineColor || GANTT_COLORS.todayLine,
      gridlines?.currentDate.lineType === 4,
    );
  }
}
