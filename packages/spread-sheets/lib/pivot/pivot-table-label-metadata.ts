import type { IPivotItemInfo } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotLabelMetadataMethods = {
  /** Label indentation of a body cell, in 8 px units (the drill button column). */
  labelIndent(
    kind: string,
    level: number,
    rowCount: number,
    compact: boolean,
  ): number {
    if (kind === 'grand') return 0;
    if (rowCount < 2) return 0;
    if (!compact) return kind === 'subtotal' || kind === 'item' ? 0 : 2.25;
    if (kind === 'item') return 3 + 2 * (rowCount - 1);
    if (kind === 'subtotal') return 2;
    return 2.25 + 2 * level;
  },
  /** `getNodeInfo` metadata for a node: field display names with their items. */
  nodeFields(pairs: readonly (readonly [string, string])[]): IPivotItemInfo[] {
    return pairs.map(([sourceName, item]) => ({
      fieldName:
        this.models.find((model) => model.sourceName === sourceName)
          ?.displayName ?? sourceName,
      // Trial: item texts that came from numeric cells of a mixed column are
      // exposed as numbers despite the public string type; do not coerce them.
      fieldItem: this._typedItem(sourceName, item) as string,
    }));
  },
  _typedItem(sourceName: string, item: string): string | number {
    const index = this.cache.fieldIndex.get(sourceName);
    const field = index === undefined ? undefined : this.cache.fields[index];
    return field?.numericKeys?.has(item) ? Number(item) : item;
  },
} satisfies ThisType<PivotTableState>;
