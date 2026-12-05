import type { PivotFieldModel } from './engine.ts';
import { PivotDataType, PivotTableFieldType, SubtotalType } from './types.ts';
import type {
  IFieldInfo,
  IPivotArea,
  IPivotItemInfo,
  IPivotNodeInfo,
  ISerializeFieldInfo,
  IValueInfo,
} from './types.ts';
import type { SlicerLike } from './pivot-table-sheet.ts';
import type { LayoutCell, PivotLayoutModel } from './layout.ts';
import { PivotTableStyle } from './theme.ts';
/** Private method signatures, also used by the extracted implementation groups. */
export interface PivotTablePrivateMethods {
  _buildCache(): void;
  _applyGroupsToCache(): void;
  _materialiseCalcItems(model: PivotFieldModel): void;
  areaFields(area: PivotTableFieldType): PivotFieldModel[];
  fieldInfo(model: PivotFieldModel): IFieldInfo;
  cacheType(sourceName: string): PivotDataType;
  _cacheItemCount(sourceName: string): number;
  _sheetSlicer(name: string): SlicerLike | undefined;
  _connectedPivots(slicer: SlicerLike): object[];
  _ensureFieldModel(sourceName: string): PivotFieldModel | undefined;
  _slicerRowFilter(exceptField?: string): Set<number> | undefined;
  fieldFor(name: string): PivotFieldModel | undefined;
  formatterForValue(valueInfo?: {
    sourceName: string;
    subtotalType: SubtotalType;
  }): string | undefined;
  formatterForLabel(fieldInfos?: { fieldName: string }[]): string | undefined;
  nodeKey(fieldInfos: IPivotItemInfo[], valueInfo: IValueInfo): string;
  findValueCell(nodeInfo: IPivotNodeInfo): LayoutCell | undefined;
  cellAt(row: number, col: number): LayoutCell | undefined;
  _matchesDataCaption(valueInfo: IValueInfo, dataName: string): boolean;
  matchesArea(cell: LayoutCell, area: IPivotArea): boolean;
  headerFieldOf(cell: LayoutCell): PivotFieldModel | undefined;
  stylesFor(cell: LayoutCell): {
    style?: PivotTableStyle;
    slot: string;
    formatter?: string;
  };
  restoreGroupingAndCalc(cache: Record<string, unknown> | undefined): void;
  allItemsOrdered(model: PivotFieldModel): string[];
  pivotFilterJson(
    model: PivotFieldModel,
    cacheFields: string[],
  ): Record<string, unknown> | undefined;
  serialiseItems(model: PivotFieldModel): unknown[];
  restorePivotFilters(
    entry: Record<string, unknown>,
    cache: Record<string, unknown> | undefined,
  ): void;
  _markStale(): void;
  serializeField(model: PivotFieldModel): ISerializeFieldInfo;
  rowItemsJson(): unknown[];
  columnItemsJson(): unknown[];
  axisItemIndex(model: PivotFieldModel, item: string): number | null;
  _refreshSheetSlicers(): void;
  _emitChanged(): void;
  clearWritten(model: PivotLayoutModel | undefined): void;
  writeCell(cell: LayoutCell, batched?: boolean): void;
  visibleItems(
    model: PivotFieldModel,
    under?: readonly (readonly [string, string])[],
  ): string[];
  filteredItemSet(model: PivotFieldModel): Set<string>;
  valuesRowShown(): boolean;
  subtotalShown(model: PivotFieldModel): boolean;
  isCollapsedItem(sourceName: string, item: string): boolean;
  pageSelection(model: PivotFieldModel): string;
  rowsFor(path: readonly (readonly [string, string | null])[]): number[];
  computeFilteredRows(): void;
  buildLayout(): PivotLayoutModel;
  cellValueFor(
    pairs: readonly (readonly [string, string])[],
    valueModel: PivotFieldModel,
  ): number | null;
  evalCalcItem(
    pairs: readonly (readonly [string, string])[],
    level: number,
    valueModel: PivotFieldModel,
  ): number | null;
  rawAggregate(
    pairs: readonly (readonly [string, string])[],
    valueModel: PivotFieldModel,
  ): number | null;
  rawAggregateValue(
    pairs: readonly (readonly [string, string])[],
    valueModel: PivotFieldModel,
  ): number | null;
  valueModelNamed(name: string): PivotFieldModel | undefined;
  labelIndent(
    kind: string,
    level: number,
    rowCount: number,
    compact: boolean,
  ): number;
  nodeFields(pairs: readonly (readonly [string, string])[]): IPivotItemInfo[];
  _typedItem(sourceName: string, item: string): string | number;
}
