import { type JsonRecord } from '../serialization.ts';
import { ModelShape } from './shape-model.ts';
import { Shape } from './shape-handle.ts';
import { GroupShape } from './shape-group.ts';
import { ShapeCollection } from './shape-collection.ts';
import { type ShapeCollectionState } from './shape-collection-state.ts';

export function shapeCollectionImportShapes(
  receiver: ShapeCollection,
  records: JsonRecord[],
): (Shape | GroupShape)[] {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
  const added: (Shape | GroupShape)[] = [];
  for (const record of records) {
    if (Array.isArray(record.children)) {
      const group = new GroupShape(
        state.sheet,
        String(record.name ?? state.nextGroupName()),
      );
      group._own(receiver);
      state.groups.set(String(group.name()), group);
      group.applyGroupJSON(record);
      // The array check identifies serialized child records; retain the raw entries.
      for (const child of record.children as JsonRecord[])
        group._attachMember(state._buildHandle(child));
      group._snapshotFromMembers(
        record.x !== undefined || record.width !== undefined
          ? {
              x: Number(record.x ?? 0),
              y: Number(record.y ?? 0),
              width: Number(record.width ?? 0),
              height: Number(record.height ?? 0),
            }
          : undefined,
      );
      state.items.push(group);
      added.push(group);
    } else {
      // The non-group builder branch yields a ModelShape; public importShapes names it Shape.
      added.push(
        state._push(state._buildHandle(record) as ModelShape) as Shape,
      );
    }
  }
  state.sheet?._view()?.schedule();
  return added;
}

export function shapeCollectionFromJSON(
  receiver: ShapeCollection,
  json: JsonRecord[],
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
  state.clear();
  for (const data of json) {
    if (Array.isArray(data.children)) {
      const group = new GroupShape(
        state.sheet,
        String(data.name ?? state.nextGroupName()),
      );
      group._own(receiver);
      state.groups.set(String(group.name()), group);
      group.applyGroupJSON(data);
      // The array check identifies serialized child records; retain the raw entries.
      for (const child of data.children as JsonRecord[])
        group._attachMember(state._buildHandle(child));
      group._snapshotFromMembers(
        data.x !== undefined || data.width !== undefined
          ? {
              x: Number(data.x ?? 0),
              y: Number(data.y ?? 0),
              width: Number(data.width ?? 0),
              height: Number(data.height ?? 0),
            }
          : undefined,
      );
      state.items.push(group);
      continue;
    }
    // The non-group JSON branch constructs a ModelShape, although the builder also handles groups.
    state.add(state._buildHandle(data) as ModelShape);
  }
  state._foldLegacyGroups();
  state.sheet?._view()?.schedule();
}
