import type { Task } from '../project.ts';
import type { TaskDependency } from '../dependency.ts';
import { GANTT_DEFAULT_ROW_HEIGHT } from './chart-constants.ts';
import { barGeometry } from './arrow-bar-geometry.ts';
import { arrowRoute } from './arrow-route.ts';
import { drawArrowPath } from './arrow-paint.ts';

/**
 * Dependency-arrow drawing for the Gantt chart part (FS / SS / FF / SF links between taskbars).
 * Every shape is our own canvas code; the routing model, colours and head sizes come from
 * black-box pixel measurement of the trial rendering:
 *
 * - FS: leaves the *from* bar's right edge at its mid-line, runs right by a small pad and drops
 *   vertically onto the *to* bar's top edge, ending in a down-pointing head on the bar.
 * - SS: leaves the left edge (pad to the left), drops to the target mid-line and runs right into
 *   the target's left edge with a right-pointing head.
 * - FF: runs right along the source mid-line to a vertical right of the target bar, drops to the
 *   target mid-line and enters its right edge with a left-pointing head.
 * - SF: leaves the left edge, drops beside the source, and enters the target's right edge with a
 *   left-pointing head; when the target edge lies right of the drop line the trial routes around
 *   the row between (down, right, down) — we reproduce that elbow. SF connectors paint in near
 *   black (measured (35,35,35)), the other three in the task blue #59A0E6.
 * - Lines are 1px wide and the taskbars paint over them (arrows are drawn below the bars).
 */

/** Colour of the FS/SS/FF connector lines and heads (measured core #59A0E6). */
export const GANTT_ARROW_COLOR = '#59A0E6';
/** SF connectors paint in near-black in the trial (measured (35,35,35)). */
export const GANTT_ARROW_COLOR_SF = '#232323';

export { barGeometry } from './arrow-bar-geometry.ts';
export { arrowRoute } from './arrow-route.ts';
export { drawArrowPath } from './arrow-paint.ts';

/** A dependency plus the grid rows of its two tasks, as the sheet hands them to the painter. */
export interface GanttArrow {
  dependency: TaskDependency<Task>;
  /** Grid row of the *from* task. */
  fromRow: number;
  /** Grid row of the *to* task. */
  toRow: number;
}

/** Draws the dependency connectors of the visible task set. `under` paints the FS/SS/FF lines
 *  (the trial draws them below the taskbars); `over` paints the SF lines (the trial draws them
 *  above the bars). */
export function drawDependencyArrows(
  ctx: CanvasRenderingContext2D,
  arrows: GanttArrow[],
  options: {
    x: number;
    width: number;
    bodyTop: number;
    bodyBottom: number;
    rowsTop: number;
    rowHeight: number;
    scrollY: number;
    dateToX: (date: Date) => number;
    pass: 'under' | 'over';
  },
): void {
  const { rowHeight } = options;
  const scale = rowHeight / GANTT_DEFAULT_ROW_HEIGHT;
  ctx.save();
  ctx.beginPath();
  ctx.rect(
    options.x,
    options.bodyTop,
    options.width + 2,
    options.bodyBottom - options.bodyTop,
  );
  ctx.clip();
  for (const { dependency, fromRow, toRow } of arrows) {
    const isSf = dependency.type === 'SF';
    if ((options.pass === 'over') !== isSf) continue;
    const fromTop = options.rowsTop + fromRow * rowHeight - options.scrollY;
    const toTop = options.rowsTop + toRow * rowHeight - options.scrollY;
    if (
      Math.max(fromTop, toTop) + rowHeight < options.bodyTop ||
      Math.min(fromTop, toTop) > options.bodyBottom
    )
      continue;
    const fromGeo = barGeometry(
      dependency.from,
      fromTop,
      rowHeight,
      options.dateToX,
    );
    const toGeo = barGeometry(dependency.to, toTop, rowHeight, options.dateToX);
    if (!fromGeo || !toGeo) continue;
    const { points, head } = arrowRoute(
      fromGeo,
      toGeo,
      dependency.type,
      scale,
      toTop,
    );
    drawArrowPath(
      ctx,
      points,
      head,
      scale,
      dependency.type === 'SF' ? GANTT_ARROW_COLOR_SF : GANTT_ARROW_COLOR,
    );
  }
  ctx.restore();
}
