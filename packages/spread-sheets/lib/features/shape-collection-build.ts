import { type JsonRecord } from '../serialization.ts';
import { ModelShape } from './shape-model.ts';
import { Shape } from './shape-handle.ts';
import { CameraShape } from './shape-camera.ts';
import { PictureShape } from './shape-picture.ts';
import { FormControlShape } from './shape-form-control.ts';
import { type TopShape } from './shape-top-level.ts';
import { GroupShape } from './shape-group.ts';
import { ShapeCollection } from './shape-collection.ts';
import { type ShapeCollectionState } from './shape-collection-state.ts';

export function shapeCollectionBuildHandle(
  receiver: ShapeCollection,
  data: JsonRecord,
): TopShape {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
  const name = String(data.name ?? 'rectangle');
  const box: [number, number, number, number] = [
    Number(data.x ?? 0),
    Number(data.y ?? 0),
    Number(data.width ?? 100),
    Number(data.height ?? 100),
  ];
  const type = Number(data.shapeType ?? 1);
  if (Array.isArray(data.children)) {
    // nested group inside a group entry
    const group = new GroupShape(state.sheet, name);
    group._own(receiver);
    state.groups.set(String(group.name()), group);
    group.applyGroupJSON(data);
    // An array of serialized child records is consumed as-is by the recursive builder.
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
    return group;
  }
  let shape: ModelShape;
  switch (true) {
    case data.control !== undefined && data.control !== null:
      shape = new FormControlShape(name, type, ...box);
      break;
    case data.cellRange !== undefined && data.cellRange !== null:
      shape = new CameraShape(name, type, ...box);
      break;
    case data.src !== undefined && data.src !== null:
      shape = new PictureShape(name, type, ...box);
      break;
    default:
      shape = new Shape(name, type, ...box);
  }
  shape.fromJSON(data);
  shape.fromShapeJSON(data);
  return shape;
}

export function shapeCollectionFoldLegacyGroups(
  receiver: ShapeCollection,
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
  const pending = new Map<string, TopShape[]>();
  for (const item of state.items) {
    const id = item.groupId();
    if (!(item instanceof GroupShape) && typeof id === 'string' && id) {
      (pending.get(id) ?? pending.set(id, []).get(id)!).push(item);
    }
  }
  if (!pending.size) return;
  const rebuilt: TopShape[] = [];
  const placed = new Set<string>();
  for (const item of state.items) {
    const id = item.groupId();
    if (item instanceof GroupShape || typeof id !== 'string' || !id) {
      rebuilt.push(item);
      continue;
    }
    if (placed.has(id)) continue;
    placed.add(id);
    const group = new GroupShape(state.sheet, id);
    group._own(receiver);
    state.groups.set(id, group);
    for (const member of pending.get(id) ?? []) group._attachMember(member);
    group._snapshotFromMembers();
    rebuilt.push(group);
  }
  state.items = rebuilt;
}
