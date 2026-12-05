import type { IPivotNodeInfo, IPivotOverwriteNodeInfo } from './types.ts';
import type { LayoutCell } from './layout.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotOverwriteValuesMethods = {
  getOverwriteList(): IPivotOverwriteNodeInfo[] {
    return [...this.overwrite.entries()].map(([key, value]) => {
      const [fieldsPart, valuePart] = key.split('\u0002');
      const [sourceName, subtotalType] = valuePart!.split('\u0003');
      const fieldInfos =
        fieldsPart && fieldsPart.length
          ? fieldsPart.split('\u0001').map((entry) => {
              const [fieldName, fieldItem] = entry.split('\u0000');
              return { fieldName: fieldName!, fieldItem: fieldItem! };
            })
          : [];
      return {
        fieldInfos,
        valueInfo: {
          sourceName: sourceName!,
          subtotalType: Number(subtotalType),
        },
        value,
      };
    });
  },
  clearOverwriteList(): void {
    this.overwrite.clear();
    this._apply();
  },
  findValueCell(nodeInfo: IPivotNodeInfo): LayoutCell | undefined {
    const key = this.nodeKey(nodeInfo.fieldInfos ?? [], nodeInfo.valueInfo);
    return this.layoutModel?.cells.find(
      (cell) =>
        cell.node &&
        this.nodeKey(cell.node.fieldInfos, cell.node.valueInfo) === key &&
        cell.value !== undefined,
    );
  },
  cellAt(row: number, col: number): LayoutCell | undefined {
    if (!this.layoutModel) return undefined;
    const r = row - this.row,
      c = col - this.col;
    return this.layoutModel.cells.find(
      (cell) => cell.row === r && cell.col === c,
    );
  },
} satisfies ThisType<PivotTableState>;
export interface PivotOverwriteValuesApi {
  getOverwriteList(): IPivotOverwriteNodeInfo[];
  /** Cancella le sostituzioni memorizzate dei valori aggregati e riscrive l'output calcolato. */
  clearOverwriteList(): void;
}
