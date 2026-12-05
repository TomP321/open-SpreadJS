import type { PaintContext } from './paint.ts';
import type { PaintGroup } from './paint-model.ts';

interface Plot {
  x: number;
  y: number;
  width: number;
  height: number;
}

function secondaryOf(pc: PaintContext, group: PaintGroup): boolean {
  return group.axisGroup !== 0 && pc.model.secondaryScale !== undefined;
}

/** The plot band the group's series are laid on (line groups use the widened band). */
export function bandFor(pc: PaintContext, group: PaintGroup): Plot {
  if (group.kind === 'line' && !secondaryOf(pc, group))
    return pc.layout.plotLine;
  return pc.layout.plot;
}

export function scaleFor(pc: PaintContext, group: PaintGroup) {
  return secondaryOf(pc, group) ? pc.model.secondaryScale! : pc.model.scale;
}
