import type { PivotFieldModel } from './engine.ts';
import { PivotTableFieldType } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotDataFieldValueMethods = {
  /**
   * @internal value lookup for the GETPIVOTDATA formula (TASK 42 item 3).
   * Field/item pairs fix the axis positions; axis fields the formula omits
   * fall back to their total level (Excel semantics). A reference into a
   * data cell supplies its whole position when no pairs are passed.
   * The trial is strict: names and items match case-sensitively, numeric
   * item indexes and `(all)` pseudo-items are not accepted, and there is no
   * special `Data` pseudo-field. Returns `undefined` for a lookup the trial
   * answers with `#REF!`.
   */
  _getDataFieldValue(
    dataName: string,
    pairs: readonly (readonly [string, string | number])[],
    refRow?: number,
    refCol?: number,
  ): number | null | undefined {
    if (!this.layoutModel) return undefined;
    const cells = this.layoutModel.cells.filter(
      (cell) =>
        cell.node &&
        (cell.kind === 'value' ||
          cell.kind === 'subtotalValue' ||
          cell.kind === 'grandValue'),
    );
    if (!cells.length) return undefined;

    let data = String(dataName ?? '');
    const wanted: { model: PivotFieldModel; item: string }[] = [];
    for (const [rawField, rawItem] of pairs) {
      if (typeof rawItem !== 'string') return undefined; // the trial rejects numeric items
      const fieldName = String(rawField);
      const model = this.models.find(
        (m) =>
          (m.area === PivotTableFieldType.rowField ||
            m.area === PivotTableFieldType.columnField) &&
          (m.displayName === fieldName || m.sourceName === fieldName),
      );
      if (!model) return undefined;
      wanted.push({ model, item: rawItem });
    }

    const refCell =
      refRow !== undefined && refCol !== undefined
        ? this.cellAt(refRow, refCol)
        : undefined;
    const implicit =
      wanted.length === 0 &&
      refCell?.node &&
      (refCell.kind === 'value' ||
        refCell.kind === 'subtotalValue' ||
        refCell.kind === 'grandValue')
        ? refCell.node
        : undefined;
    if (implicit && !data) data = implicit.valueInfo.sourceName;
    if (!data) return undefined;

    const axis = [
      ...this.areaFields(PivotTableFieldType.rowField),
      ...this.areaFields(PivotTableFieldType.columnField),
    ];
    const hit = cells.find((cell) => {
      const node = cell.node!;
      if (!this._matchesDataCaption(node.valueInfo, data)) return false;
      for (const { model, item } of wanted) {
        const entry = node.fieldInfos.find(
          (info) => info.fieldName === model.sourceName,
        );
        if (!entry || String(entry.fieldItem) !== item) return false;
      }
      if (implicit) return node === implicit;
      for (const model of axis) {
        if (wanted.some((w) => w.model === model)) continue;
        if (node.fieldInfos.some((info) => info.fieldName === model.sourceName))
          return false;
      }
      return true;
    });
    if (!hit) return undefined;
    const over = this.overwrite.get(
      this.nodeKey(hit.node!.fieldInfos, hit.node!.valueInfo),
    );
    if (over !== undefined) return over;
    return hit.value === undefined ? 0 : hit.value;
  },
} satisfies ThisType<PivotTableState>;
export interface PivotDataFieldValueApi {
  /**
   * @internal value lookup for the GETPIVOTDATA formula (TASK 42 item 3).
   * Field/item pairs fix the axis positions; axis fields the formula omits
   * fall back to their total level (Excel semantics). A reference into a
   * data cell supplies its whole position when no pairs are passed.
   * The trial is strict: names and items match case-sensitively, numeric
   * item indexes and `(all)` pseudo-items are not accepted, and there is no
   * special `Data` pseudo-field. Returns `undefined` for a lookup the trial
   * answers with `#REF!`.
   */
  _getDataFieldValue(
    dataName: string,
    pairs: readonly (readonly [string, string | number])[],
    refRow?: number,
    refCol?: number,
  ): number | null | undefined;
}
