import type { PivotTableState } from './pivot-table-state.ts';
import type { PivotFieldModel } from './engine.ts';
import type { IPivotTableOption } from './types.ts';
import type { RowEntry } from './pivot-table-layout-types.ts';
export function layoutRows(
  this: PivotTableState,
  rowFields: PivotFieldModel[],
  options: IPivotTableOption,
  showDrill: boolean,
  tabular: boolean,
  grandRow: boolean,
): RowEntry[] {
  const rows: RowEntry[] = [];
  const walkRows = (
    level: number,
    path: string[],
    firstOf: boolean[],
  ): void => {
    const model = rowFields[level]!;
    const under = path.map(
      (item, i) => [rowFields[i]!.sourceName, item] as const,
    ); // Fixed readonly field/item tuple required by the path type.
    const isLeafLevel = level === rowFields.length - 1;
    this.visibleItems(model, under).forEach((item, order) => {
      const itemPath = [...path, item];
      const mine = [...firstOf, order === 0];
      const showSub = !isLeafLevel && this.subtotalShown(model);
      const onTop = showSub && model.isShowSubtotalTop === true;
      const collapsed =
        !isLeafLevel &&
        showDrill &&
        this.isCollapsedItem(model.sourceName, item);
      if (showSub && onTop)
        rows.push({
          kind: 'subtotal',
          path: itemPath,
          level,
          firstOf: mine,
          values: true,
        });
      if (isLeafLevel) {
        rows.push({
          kind: 'item',
          path: itemPath,
          level,
          firstOf: mine,
          values: true,
        });
        if (options.insertBlankLineAfterEachItem)
          rows.push({
            kind: 'blank',
            path: itemPath,
            level,
            firstOf: mine,
            values: false,
          });
      } else if (collapsed) {
        // A collapsed group row aggregates its items, like the trial.
        rows.push({
          kind: 'group',
          path: itemPath,
          level,
          firstOf: mine,
          values: true,
        });
      } else {
        if (!tabular)
          rows.push({
            kind: 'group',
            path: itemPath,
            level,
            firstOf: mine,
            values: false,
          });
        walkRows(level + 1, itemPath, mine);
      }
      if (showSub && !onTop && !collapsed)
        rows.push({
          kind: 'subtotal',
          path: itemPath,
          level,
          firstOf: mine,
          values: true,
        });
    });
  };
  if (rowFields.length) walkRows(0, [], []);
  else
    rows.push({ kind: 'item', path: [], level: -1, firstOf: [], values: true });
  if (grandRow)
    rows.push({ kind: 'grand', path: [], level: 0, firstOf: [], values: true });
  return rows;
}
