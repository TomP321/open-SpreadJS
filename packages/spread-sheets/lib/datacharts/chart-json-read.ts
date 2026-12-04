import type { IDataChartConfig, JsonAny } from './types.ts';
import type { DataChart } from './data-chart.ts';
import { datachartState } from './datachart-state.ts';

export function restoreDataChart(receiver: DataChart, json: Record<string, unknown>, shapeData: JsonAny, frame: JsonAny, chartConfig: IDataChartConfig): DataChart {
    const chart = datachartState(receiver);
    chart._config = chartConfig;
    chart._shapeId = Number(frame.nvGraphicFramePr?.cNvPr?.id ?? 2);
    chart.props.isLocked = json.isLocked !== false;
    chart.props.canPrint = json.canPrint !== false;
    chart.props.dynamicMove = json.dynamicMove !== false;
    chart.props.dynamicSize = json.dynamicSize !== false;
    chart.props.allowResize = json.allowResize !== false;
    chart.props.allowMove = json.allowMove !== false;
    chart.props.alt = String(json.alt ?? '');
    if (frame.nvGraphicFramePr?.cNvPr?.hidden) chart.props.isVisible = false;
    const start = shapeData.startPoint;
    const end = shapeData.endPoint;
    if (start && end) chart._setAnchors({
        row: Number(start.row), col: Number(start.col), dx: Number(start.colOffset ?? 0), dy: Number(start.rowOffset ?? 0),
        endRow: Number(end.row), endCol: Number(end.col), endDx: Number(end.colOffset ?? 0), endDy: Number(end.rowOffset ?? 0),
    });
    return receiver;
}
