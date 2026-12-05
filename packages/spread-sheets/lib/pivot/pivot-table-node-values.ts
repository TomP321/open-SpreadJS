import type {
  IPivotItemInfo,
  IPivotNodeInfo,
  IPivotTableRange,
  IValueInfo,
} from './types.ts';
import { Range } from '../primitives.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotNodeValuesMethods = {
  // ------------------------------------------------------- node accessors

  nodeKey(fieldInfos: IPivotItemInfo[], valueInfo: IValueInfo): string {
    const fields = (fieldInfos ?? [])
      .map((info) => `${info.fieldName}\u0000${info.fieldItem}`)
      .join('\u0001');
    return `${fields}\u0002${valueInfo.sourceName}\u0003${valueInfo.subtotalType}`;
  },
  getRange(): IPivotTableRange {
    if (!this.layoutModel) return { page: null, content: null };
    const model = this.layoutModel;
    const contentRange = new Range(
      this.row + model.contentTop,
      this.col + model.contentLeft,
      model.contentRowCount,
      model.contentColCount,
    );
    const page =
      model.pageRowCount > 0
        ? new Range(
            this.row + model.contentTop - model.pageRowCount - 1,
            this.col + model.pageLeft,
            model.pageRowCount,
            model.pageColCount,
          )
        : null;
    return { page, content: contentRange };
  },
  getNodeInfo(row: number, col: number): IPivotNodeInfo | undefined {
    const cell = this.cellAt(row, col);
    return cell?.node
      ? {
          fieldInfos: cell.node.fieldInfos.map((info) => ({ ...info })),
          valueInfo: { ...cell.node.valueInfo },
        }
      : undefined;
  },
  getNodeValue(nodeInfo: IPivotNodeInfo): number {
    // The public numeric signature is narrower than the legacy null/undefined sentinels.
    if (!nodeInfo) return undefined as never;
    const key = this.nodeKey(nodeInfo.fieldInfos ?? [], nodeInfo.valueInfo);
    const value = this.overwrite.get(key);
    if (value !== undefined) return value;
    // The trial reports null for calculated fields/items without an overwrite, despite the numeric signature.
    const cell = this.findValueCell(nodeInfo);
    if (cell?.node) {
      const valueModel = this.fieldFor(nodeInfo.valueInfo?.sourceName ?? '');
      if (
        valueModel?.calcFormula ||
        this.calcFields.has(valueModel?.sourceName ?? '')
      )
        return null as never;
      if (
        (nodeInfo.fieldInfos ?? []).some(
          (info) => this.fieldFor(info.fieldName)?.calcItems?.size,
        )
      )
        return null as never;
    }
    return undefined as never; // No overwrite: preserve the legacy sentinel.
  },
  setNodeValue(nodeInfo: IPivotNodeInfo, value?: number): void {
    if (!nodeInfo) return;
    const key = this.nodeKey(nodeInfo.fieldInfos ?? [], nodeInfo.valueInfo);
    if (value === undefined) this.overwrite.delete(key);
    else this.overwrite.set(key, Number(value));
    const cell = this.findValueCell(nodeInfo);
    if (cell) this.writeCell(cell);
  },
} satisfies ThisType<PivotTableState>;
export interface PivotNodeValuesApi {
  getRange(): IPivotTableRange;
  getNodeInfo(row: number, col: number): IPivotNodeInfo | undefined;
  getNodeValue(nodeInfo: IPivotNodeInfo): number;
  setNodeValue(nodeInfo: IPivotNodeInfo, value?: number): void;
}
