import type { Worksheet } from '../worksheet.ts';
import { DataChart } from './data-chart.ts';
import type { DataChartManager } from './manager.ts';

export interface DataChartManagerPrivateState {
    sheet?: Worksheet;
    items: DataChart[];
    shiftBound: boolean;
    ensureShiftBound(): void;
}

// Same receiver, not a copy: private state and prototype remain on DataChartManager.
export function managerState(receiver: DataChartManager): Omit<DataChartManager, never> & DataChartManagerPrivateState {
    // The internal view exposes only the private members used by the moved implementations.
    return receiver as unknown as Omit<DataChartManager, never> & DataChartManagerPrivateState;
}
