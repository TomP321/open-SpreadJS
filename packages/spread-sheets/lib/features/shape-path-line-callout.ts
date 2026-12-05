import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon } from './shape-path-primitives.ts';

/**
 * Line callouts (`lineCalloutN…`): a text box in the upper-right area joined to a tail
 * point in the lower-left by a leader with 0-2 bends. TASK 60 item 3 (trial measures): the
 * box spans the right of the adv box and the tail reaches the lower-left corner; the
 * accent-bar and no-border variants paint the box with a DOTTED outline, the accent bar
 * standing on the tail end, and "border and accent bar" keeps both solid.
 */
export function lineCallout(
  g: GeomCtx,
  kind: 'straight' | 'bent' | 'zigzag' | 'drop',
  bar: boolean,
  outlined: boolean,
): void {
  const { ctx } = g;
  const boxX = 0.36,
    boxY = 0.04,
    boxH = 0.62;
  const tailX = kind === 'drop' ? 0.06 : 0;
  const tailY = 0.96;
  if (outlined) {
    polygon(g, [
      [boxX, boxY],
      [1, boxY],
      [1, boxY + boxH],
      [boxX, boxY + boxH],
    ]);
  } else {
    dashedRect(g, boxX, boxY, 1, boxY + boxH);
  }
  let leader: [number, number][];
  switch (kind) {
    case 'straight':
      leader = [
        [tailX, tailY],
        [boxX + 0.02, boxY + boxH],
      ];
      break;
    case 'bent':
      leader = [
        [tailX, tailY],
        [boxX + 0.1, tailY],
        [boxX + 0.1, boxY + boxH],
      ];
      break;
    case 'zigzag':
      leader = [
        [tailX, tailY],
        [boxX + 0.26, tailY],
        [boxX + 0.26, boxY + boxH + 0.18],
        [boxX + 0.06, boxY + boxH + 0.18],
        [boxX + 0.06, boxY + boxH],
      ];
      break;
    default:
      leader = [
        [tailX, tailY],
        [tailX + 0.16, tailY - 0.24],
        [boxX + 0.02, boxY + boxH],
      ];
  }
  const startPoint = leader[0];
  ctx.moveTo(g.x + startPoint[0] * g.w, g.y + startPoint[1] * g.h);
  for (const [fx, fy] of leader.slice(1))
    ctx.lineTo(g.x + fx * g.w, g.y + fy * g.h);
  if (bar) {
    const bx = g.x + tailX * g.w,
      by = g.y + tailY * g.h;
    ctx.moveTo(bx, by);
    ctx.lineTo(bx, by - g.h * 0.18);
  }
}

/** A rectangle emitted as short dash segments (used by the trial's dotted callout boxes). */
function dashedRect(
  g: GeomCtx,
  fx0: number,
  fy0: number,
  fx1: number,
  fy1: number,
): void {
  const { ctx, x, y, w, h } = g;
  const x0 = x + fx0 * w,
    y0 = y + fy0 * h,
    x1 = x + fx1 * w,
    y1 = y + fy1 * h;
  const dash = 2.6,
    gap = 2.4,
    seg = dash + gap;
  const side = (ax: number, ay: number, bx: number, by: number): void => {
    const len = Math.hypot(bx - ax, by - ay);
    const n = Math.max(1, Math.round(len / seg));
    const ux = (bx - ax) / n,
      uy = (by - ay) / n;
    const k = Math.min(1, dash / seg);
    for (let i = 0; i < n; i++) {
      ctx.moveTo(ax + ux * i, ay + uy * i);
      ctx.lineTo(ax + ux * i + ux * k, ay + uy * i + uy * k);
    }
  };
  side(x0, y0, x1, y0);
  side(x1, y0, x1, y1);
  side(x1, y1, x0, y1);
  side(x0, y1, x0, y0);
}
