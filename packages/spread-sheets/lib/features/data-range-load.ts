import type { DataRangeManager } from './data-range-manager.ts';
import { DataRange } from './data-range.ts';
import type { IDataProvider, DataRangeRecord } from './data-range-types.ts';

export function loadDataRanges(json: unknown[], manager: DataRangeManager): void {
  // Access the same manager state after each provider callback.
  const state = manager as unknown as { ranges: Map<string, DataRange> };
  for (const raw of json) {
    const record = raw as DataRangeRecord;
    if (!record || typeof record.name !== 'string') continue;
    const provider = (record.dataProvider ?? {}) as IDataProvider;
    const created = new DataRange(record.name, provider, record.range ?? { row: 0, col: 0, rowCount: 0, colCount: 0 }, record.options);
    (provider as { fromJSON?: (options: { typeName: string, [prop: string]: unknown }) => void }).fromJSON?.(
      (record.dataProvider ?? { typeName: '' }) as { typeName: string, [prop: string]: unknown },
    );
    state.ranges.set(record.name, created);
  }
}
