import { type Worksheet } from '../worksheet.ts';
import { type JsonRecord } from '../serialization.ts';
import { ModelShape } from './shape-model.ts';
import { type TopShape } from './shape-top-level.ts';
import { GroupShape } from './shape-group.ts';
import { ShapeCollection } from './shape-collection.ts';

interface ShapeCollectionMembers {
  items: TopShape[];
  groups: Map<string, GroupShape>;
  knownGroups: Set<GroupShape>;
  sheet?: Worksheet;
  _any(name: string): TopShape | undefined;
  _top(name: string): TopShape | undefined;
  _ownerOf(item: TopShape): GroupShape | undefined;
  _push<T extends ModelShape>(shape: T): T;
  _buildHandle(data: JsonRecord): TopShape;
  _foldLegacyGroups(): void;
}

export type ShapeCollectionState = Omit<ShapeCollection, never> &
  ShapeCollectionMembers;
