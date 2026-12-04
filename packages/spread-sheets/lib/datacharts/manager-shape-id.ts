import type { Worksheet } from '../worksheet.ts';
import { DataChart } from './data-chart.ts';
import type { DataChartManager } from './manager.ts';
import { managerState } from './manager-state.ts';

export function nextDataChartShapeId(receiver: DataChartManager): number {
    const state = managerState(receiver);
    let max = 1;
    const sheet = state.sheet;
    const workbook = sheet?.getParent();
    const sheets: Worksheet[] = workbook ? [...workbook.sheets] : sheet ? [sheet] : [];
    for (const other of sheets) {
        for (const chart of other.charts.all()) max = Math.max(max, Number((chart as unknown as { _shapeId?: number })._shapeId ?? 1));
        for (const item of (other.dataCharts.all() as DataChart[])) max = Math.max(max, item._shapeId);
    }
    return max + 1;
}
