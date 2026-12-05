import type { PivotTableState } from './pivot-table-state.ts';
import type { PivotFieldModel } from './engine.ts';
import type { ColLeaf } from './pivot-table-layout-types.ts';
export function layoutColumns(
  this: PivotTableState,
  colFields: PivotFieldModel[],
  valueFields: PivotFieldModel[],
  valuesOuter: boolean,
  showDrill: boolean,
  grandColumn: boolean,
): ColLeaf[] {
  const leaves: ColLeaf[] = [];
  const walkCol = (
    level: number,
    path: string[],
    value: PivotFieldModel,
  ): void => {
    if (level >= colFields.length) {
      leaves.push({
        kind: 'item',
        path,
        level,
        depth: colFields.length,
        value,
        groupStart: false,
      });
      return;
    }
    const model = colFields[level]!;
    const under = path.map(
      (item, i) => [colFields[i]!.sourceName, item] as const,
    ); // Fixed readonly field/item tuple required by the path type.
    for (const item of this.visibleItems(model, under)) {
      const child = [...path, item];
      if (showDrill && this.isCollapsedItem(model.sourceName, item)) {
        leaves.push({
          kind: 'item',
          path: child,
          level,
          depth: level + 1,
          value,
          groupStart: false,
        });
        continue;
      }
      const before = leaves.length;
      walkCol(level + 1, child, value);
      if (leaves.length === before) continue;
      if (level < colFields.length - 1 && this.subtotalShown(model))
        leaves.push({
          kind: 'subtotal',
          path: child,
          level,
          depth: level + 1,
          value,
          groupStart: false,
        });
    }
  };
  for (const value of valuesOuter ? valueFields : [valueFields[0]!]) {
    const before = leaves.length;
    walkCol(0, [], value);
    if (leaves.length === before)
      leaves.push({
        kind: 'item',
        path: [],
        level: 0,
        depth: 0,
        value,
        groupStart: true,
      });
    else leaves[before]!.groupStart = true;
  }
  if (grandColumn)
    for (const value of valuesOuter ? valueFields : [valueFields[0]!])
      leaves.push({
        kind: 'grand',
        path: [],
        level: 0,
        depth: 0,
        value,
        groupStart: false,
      });
  return leaves;
}
