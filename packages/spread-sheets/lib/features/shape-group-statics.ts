import { type TopShape } from './shape-top-level.ts';
import { GroupShape } from './shape-group.ts';

interface GroupShapeStatics {
  memberBox(item: TopShape): { x: number; y: number; w: number; h: number };
}
export function groupShapeStatics(): GroupShapeStatics {
  // Same constructor: private static dispatch is kept on GroupShape.
  return GroupShape as unknown as GroupShapeStatics;
}
