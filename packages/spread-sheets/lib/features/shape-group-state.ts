import { type JsonRecord } from '../serialization.ts';
import { type TopShape } from './shape-top-level.ts';
import { GroupShape } from './shape-group.ts';
import { ShapeCollection } from './shape-collection.ts';

interface GroupShapeMembers {
  members: TopShape[];
  collection: ShapeCollection | undefined;
  canvas?: HTMLCanvasElement;
  _box: { x: number; y: number; width: number; height: number };
  _entries: Map<TopShape, { dx: number; dy: number; w: number; h: number }>;
  _layoutW: number;
  _layoutH: number;
  _ratios(): { fx: number; fy: number };
  _syncBoxAnchors(): void;
  _applyLayout(): void;
  _includeMember(member: TopShape): void;
  flags: JsonRecord;
  props: JsonRecord;
  box(): { x: number; y: number; width: number; height: number };
  extreme(pick: 'start' | 'end'): TopShape | undefined;
  paintTo(ctx: CanvasRenderingContext2D, width: number, height: number): void;
}

export type GroupShapeState = Omit<GroupShape, never> & GroupShapeMembers;
