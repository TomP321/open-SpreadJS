import type { TaskDependencyType } from '../dependency.ts';
import { GANTT_DEFAULT_ROW_HEIGHT } from './chart-constants.ts';

/** Pads (px at the 30px reference row) measured from the trial routing. */
const FS_VPAD = 4.5; // FS vertical right of the source bar's right edge
const SS_VPAD = 6.5; // SS vertical left of the source bar's left edge
const FF_VPAD = 2.5; // FF vertical right of the target bar's right edge
const SF_VPAD = 1.0; // SF exit vertical left of the source bar's left edge
const SF_ARROUND = 7.5; // SF around-route: vertical right of the target bar's right edge

export interface Point {
  x: number;
  y: number;
}
export interface Head {
  x: number;
  y: number;
  dir: 'left' | 'right' | 'up' | 'down';
}

/** The connector polyline + arrow head for one link, following the trial routing model. */
export function arrowRoute(
  from: {
    left: number;
    right: number;
    midY: number;
    top: number;
    bottom: number;
  },
  to: {
    left: number;
    right: number;
    midY: number;
    top: number;
    bottom: number;
  },
  type: TaskDependencyType,
  scale: number,
  /** Canvas y of the *to* task's row top (the SF around-route drops just above the row above). */
  toRowTop: number,
): { points: Point[]; head: Head } {
  const p = (v: number): number => v * scale;
  if (type === 'FS') {
    const vx = from.right + 1 + p(FS_VPAD);
    const down = to.top >= from.midY;
    const ey = down ? to.top : to.bottom;
    return {
      points: [
        { x: from.right + 1, y: from.midY },
        { x: vx, y: from.midY },
        { x: vx, y: ey },
      ],
      head: { x: vx, y: ey, dir: down ? 'down' : 'up' },
    };
  }
  if (type === 'SS') {
    const vx = from.left - 1 - p(SS_VPAD);
    return {
      points: [
        { x: from.left, y: from.midY },
        { x: vx, y: from.midY },
        { x: vx, y: to.midY },
        { x: to.left + 2, y: to.midY },
      ],
      head: { x: to.left + 2, y: to.midY, dir: 'right' },
    };
  }
  if (type === 'FF') {
    const vx = to.right + 1 + p(FF_VPAD);
    return {
      points: [
        { x: from.right + 1, y: from.midY },
        { x: vx, y: from.midY },
        { x: vx, y: to.midY },
        { x: to.right, y: to.midY },
      ],
      head: { x: to.right, y: to.midY, dir: 'left' },
    };
  }
  // SF: exit left, then either a plain drop into the target's right edge, or (when the target
  // edge sits right of the drop line, trial-observed) an elbow around the row between.
  const ex = from.left - 1 - p(SF_VPAD);
  if (to.right + p(SF_ARROUND) < ex) {
    return {
      points: [
        { x: from.left, y: from.midY },
        { x: ex, y: from.midY },
        { x: ex, y: to.midY },
        { x: to.right, y: to.midY },
      ],
      head: { x: to.right, y: to.midY, dir: 'left' },
    };
  }
  const detourY =
    toRowTop - Math.max(1, scale * GANTT_DEFAULT_ROW_HEIGHT) - 0.5;
  const dx = to.right + 1 + p(SF_ARROUND);
  return {
    points: [
      { x: from.left, y: from.midY },
      { x: ex, y: from.midY },
      { x: ex, y: detourY },
      { x: dx, y: detourY },
      { x: dx, y: to.midY },
      { x: to.right + 1, y: to.midY },
    ],
    head: { x: to.right + 1, y: to.midY, dir: 'left' },
  };
}
