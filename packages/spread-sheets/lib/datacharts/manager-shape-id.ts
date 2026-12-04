import type { Worksheet } from '../worksheet.ts';
import type { DataChartManager } from './manager.ts';
import { managerState } from './manager-state.ts';

export function nextDataChartShapeId(receiver: DataChartManager): number {
    const state = managerState(receiver);
    let max = 1;
    const sheet = state.sheet;
    const workbook = sheet?.getParent();
    let sheets: Worksheet[];
    if (workbook) sheets = [...workbook.sheets];
    else sheets = sheet ? [sheet] : [];
    for (const other of sheets) {
        for (const chart of other.charts.all()) max = Math.max(max, Number(chart._shapeId ?? 1));
        for (const item of other.dataCharts.all()) max = Math.max(max, item._shapeId);
    }
    return max + 1;
}
