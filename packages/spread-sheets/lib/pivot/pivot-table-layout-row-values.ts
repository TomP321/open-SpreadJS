import type { PivotTableState } from './pivot-table-state.ts';
import type { LayoutCell } from './layout.ts';
import type { ColLeaf, RowEntry } from './pivot-table-layout-types.ts';
import type { PivotFieldModel } from './engine.ts';
import type { IPivotTableOption } from './types.ts';
import { SubtotalType } from './types.ts';
export function layoutRowValues(this: PivotTableState, cells: LayoutCell[], entry: RowEntry, gridRow: number, stripe: string | undefined, leaves: ColLeaf[], rowFields: PivotFieldModel[], colFields: PivotFieldModel[], valueLeft: number, options: IPivotTableOption): void {
  const rowDepth = entry.kind === 'item' ? rowFields.length : entry.kind === 'grand' ? 0 : entry.level + 1;
  for (const [index, leaf] of leaves.entries()) {
    if (!entry.values) {
      // Expanded group rows keep their node metadata, without a value.
      const groupPairs: (readonly [string, string])[] = [];
      for (let level = 0; level <= entry.level; level++) groupPairs.push([rowFields[level]!.sourceName, entry.path[level]!]);
      cells.push({
        row: gridRow, col: valueLeft + index, kind: 'value', value: undefined,
        node: {
          fieldInfos: this.nodeFields(groupPairs),
          valueInfo: { sourceName: leaf.value.displayName, subtotalType: leaf.value.subtotal ?? SubtotalType.sum },
        },
        slot: `rowSubheading${Math.min(3, entry.level + 1)}Style`,
      });
      continue;
    }
    const pairs: (readonly [string, string])[] = [];
    for (let level = 0; level < rowDepth; level++) pairs.push([rowFields[level]!.sourceName, entry.path[level]!]);
    for (let level = 0; level < leaf.depth; level++) pairs.push([colFields[level]!.sourceName, leaf.path[level]!]);
    const subtotal = leaf.value.subtotal ?? SubtotalType.sum;
    const rowsIn = this.rowsFor(pairs);
    const isCalcContext = pairs.some(([field, item]) => this.fieldFor(field)?.calcItems?.has(String(item)));
    // An intersection without source rows stays empty, like the trial.
    const value = rowsIn.length || isCalcContext
      ? this.cellValueFor(pairs, leaf.value)
      : undefined;
    const missing = value === undefined || value === null
      ? (options.showMissing !== false && options.missingCaption !== undefined && options.missingCaption !== ''
        ? String(options.missingCaption) : undefined)
      : undefined;
    const slot = entry.kind === 'grand' ? 'grandTotalRowStyle'
      : leaf.kind === 'grand' ? 'grandTotalColumnStyle'
      : entry.kind === 'subtotal' ? `subtotalRow${Math.min(3, Math.max(1, entry.level + 1))}Style`
      : leaf.kind === 'subtotal' ? `subtotalColumn${Math.min(3, leaf.level + 1)}Style`
      : stripe ?? 'wholeTableStyle';
    cells.push({
      row: gridRow, col: valueLeft + index,
      kind: entry.kind === 'grand' ? 'grandValue' : entry.kind === 'subtotal' ? 'subtotalValue' : 'value',
      text: missing, value,
      node: {
        fieldInfos: this.nodeFields(pairs),
        valueInfo: { sourceName: leaf.value.displayName, subtotalType: subtotal },
      },
      slot,
    });
  }
}
