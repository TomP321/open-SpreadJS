import { ShapeCollection } from './shape-collection.ts';
import { type ShapeCollectionState } from './shape-collection-state.ts';

export function shapeCollectionNextGroupName(
  receiver: ShapeCollection,
): string {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
  let hasName1 = false;
  for (const group of state.knownGroups)
    if (String(group.name()) === 'GroupShape 1') {
      hasName1 = true;
      break;
    }
  if (!hasName1) return 'GroupShape 1';
  let n = state.items.length + 1;
  for (;;) {
    const name = `GroupShape ${n}`;
    let taken = false;
    for (const group of state.knownGroups)
      if (String(group.name()) === name) {
        taken = true;
        break;
      }
    if (!taken) return name;
    n++;
  }
}

export function shapeCollectionNextName(
  receiver: ShapeCollection,
  preset: string,
): string {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
  let max = 0;
  const pattern = new RegExp(
    `^${preset.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?: (\\d+))?$`,
  );
  for (const item of state.items) {
    const match = pattern.exec(String(item.name()));
    if (match) max = Math.max(max, match[1] ? Number(match[1]) : 1);
  }
  return `${preset} ${max + 1}`;
}

export function shapeCollectionUniqueName(
  receiver: ShapeCollection,
  base: string,
): string {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
  if (!state.get(base)) return base;
  let i = 2;
  while (state.get(`${base} ${i}`)) i++;
  return `${base} ${i}`;
}
