import type { DataRange } from './data-range.ts';
import type { IDataProvider } from './data-range-types.ts';

interface DataRangeShadowState {
  dataProvider: IDataProvider;
  _box: { row: number; col: number; rowCount: number; colCount: number };
  _shadow: Map<string, unknown>;
}

export function refreshDataRangeShadow(range: DataRange): void {
  // The original receiver is needed: provider callbacks can change the covered range.
  const state = range as unknown as DataRangeShadowState;
  state._shadow.clear();
  const getValue = state.dataProvider?.getValue;
  if (typeof getValue !== 'function') return;
  for (let r = 0; r < state._box.rowCount; r++) {
    for (let c = 0; c < state._box.colCount; c++) {
      const value = getValue(r, c);
      if (value !== undefined)
        state._shadow.set(`${state._box.row + r}:${state._box.col + c}`, value);
    }
  }
}
