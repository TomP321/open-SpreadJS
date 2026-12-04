import type { IValueInfo } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotDataCaptionMethods = {
  // --------------------------------------------------------- GETPIVOTDATA

  /** @internal case-insensitive model lookup (GETPIVOTDATA field names). */
  /** @internal whether one data-area node answers a GETPIVOTDATA `data_name`
   * (case-sensitive: the trial rejects `sum of amount`-style captions). */
  _matchesDataCaption(valueInfo: IValueInfo, dataName: string): boolean {
    return dataName !== '' && valueInfo.sourceName === dataName;
  },
} satisfies ThisType<PivotTableState>;
