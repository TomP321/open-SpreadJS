import type { Worksheet } from '../worksheet.ts';
import { DataChart, SHAPE_TYPE } from './data-chart.ts';
import type { DataChartManager } from './manager.ts';
import { managerState } from './manager-state.ts';

export function restoreDataChartShapes(receiver: DataChartManager, list: Record<string, unknown>[]): void {
    const state = managerState(receiver);
    state.clear();
    for (const json of list) {
        if (Number(json.shapeType) !== SHAPE_TYPE) continue;
        // fromShape keeps a required Worksheet signature, while a standalone manager may have no sheet.
        state.items.push(DataChart.fromShape(state.sheet as Worksheet, json));
    }
    state.ensureShiftBound();
    state.sheet?._view()?.schedule();
}

/** Shape entries that belong to data charts. */
export function isDataChartShapeJson(json: Record<string, unknown>): boolean {
    return Number(json.shapeType) === SHAPE_TYPE;
}
