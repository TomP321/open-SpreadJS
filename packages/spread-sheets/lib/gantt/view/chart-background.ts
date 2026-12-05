import type { Timescale } from '../appearance.ts';
import type { GanttChartGeometry } from './chart-geometry.ts';
import { GANTT_COLORS } from './chart-constants.ts';

export function drawChartBackground(
  ctx: CanvasRenderingContext2D,
  x: number,
  width: number,
  timescale: Timescale,
  geometry: GanttChartGeometry,
  bodyTop: number,
  bodyBottom: number,
  rowsEnd: number,
  firstColumn: number,
  lastColumn: number,
): void {
  const { dayAt, columnPos, columnX } = geometry;
  // --- body background ------------------------------------------------------
  ctx.fillStyle = GANTT_COLORS.bodyBackground;
  ctx.fillRect(x, bodyTop, width + 2, bodyBottom - bodyTop + 2);

  // --- non-working time shading (Saturdays and Sundays) ---------------------
  const nonWorking = timescale.nonWorkingTime;
  if (nonWorking.drawMode !== 'None') {
    ctx.fillStyle = nonWorking.color || GANTT_COLORS.nonWorking;
    for (let i = firstColumn; i < lastColumn; i++) {
      const dow = dayAt(i).getDay();
      if (dow !== 0 && dow !== 6) continue;
      const left = columnX(i) + 1;
      const right = Math.round(columnPos(i + 1)) - 1;
      if (right >= left)
        ctx.fillRect(left, bodyTop, right - left + 1, rowsEnd - bodyTop);
    }
  }
}
