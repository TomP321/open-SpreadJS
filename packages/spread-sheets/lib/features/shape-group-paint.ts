import { GroupShape } from './shape-group.ts';
import { type GroupShapeState } from './shape-group-state.ts';

export function groupShapePaintTo(
  receiver: GroupShape,
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
  const box = state._box;
  if (box.width <= 0 || box.height <= 0) return;
  ctx.save();
  ctx.scale(width / box.width, height / box.height);
  ctx.translate(-box.x, -box.y);
  for (const item of state.members) {
    ctx.save();
    ctx.translate(Number(item.x()) || 0, Number(item.y()) || 0);
    item.paintShapeTo(
      ctx,
      Math.max(1, Math.round(Number(item.width()) || 1)),
      Math.max(1, Math.round(Number(item.height()) || 1)),
    );
    ctx.restore();
  }
  ctx.restore();
}
