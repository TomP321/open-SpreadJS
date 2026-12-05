import type { PivotTableState } from './pivot-table-state.ts';
import type { LayoutCell, PivotLayoutModel } from './layout.ts';
import type { PivotFieldModel } from './engine.ts';
import type { IPivotTableOption } from './types.ts';
import type { FinishLayout, PivotLabel } from './pivot-table-layout-types.ts';
import { GrandTotalPosition } from './types.ts';
export function layoutNoValues(
  this: PivotTableState,
  cells: LayoutCell[],
  rowFields: PivotFieldModel[],
  pageFields: PivotFieldModel[],
  options: IPivotTableOption,
  compact: boolean,
  label: PivotLabel,
  finish: FinishLayout,
): PivotLayoutModel {
  if (!rowFields.length) {
    for (let r = 0; r < 18; r++)
      for (let c = 0; c < 3; c++)
        cells.push({ row: r, col: c, kind: 'value', slot: 'wholeTableStyle' });
    return finish(
      pageFields.length,
      Math.max(0, pageFields.length + 1 - this.row),
      18,
      3,
    );
  }
  const paths: string[][] = [[]];
  for (const model of rowFields) {
    const next: string[][] = [];
    for (const path of paths) {
      const under = path.map(
        (item, i) => [rowFields[i]!.sourceName, item] as const,
      ); // Fixed readonly field/item tuple required by the path type.
      for (const item of this.visibleItems(model, under))
        next.push([...path, item]);
    }
    paths.length = 0;
    paths.push(...next);
  }
  const corner =
    rowFields.length === 1 ? rowFields[0]!.displayName : 'Row Labels';
  cells.push({
    row: 0,
    col: 0,
    kind: 'corner',
    text: corner,
    slot: 'firstHeaderCellStyle',
  });
  let r = 1;
  for (const path of paths) {
    const col = compact ? 0 : Math.max(0, path.length - 1);
    cells.push({
      row: r,
      col,
      kind: 'rowLabel',
      text: label(rowFields[path.length - 1], path[path.length - 1]),
      level: path.length - 1,
      slot: 'wholeTableStyle',
    });
    r++;
  }
  const labelGrand =
    ((options.grandTotalPosition ?? GrandTotalPosition.both) &
      GrandTotalPosition.row) !==
    0;
  if (labelGrand)
    cells.push({
      row: r,
      col: 0,
      kind: 'grandLabel',
      text: 'Grand Total',
      slot: 'grandTotalRowStyle',
    });
  return finish(
    pageFields.length,
    Math.max(0, pageFields.length + 1 - this.row),
    r + (labelGrand ? 1 : 0),
    1,
  );
}
