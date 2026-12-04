import type { AnchorSnapshot } from './chart-anchor-types.ts';
import type { DataChart } from './data-chart.ts';
import { datachartState } from './datachart-state.ts';

export function deriveChartAnchors(receiver: DataChart): AnchorSnapshot {
    const state = datachartState(receiver);
    const rows = state._rows(), cols = state._cols();
    const x = Number(state.props.x), y = Number(state.props.y);
    const endX = x + Number(state.props.width), endY = y + Number(state.props.height);
    const row = rows?.indexAtOffset(y) ?? Math.floor(y / 20);
    const col = cols?.indexAtOffset(x) ?? Math.floor(x / 62);
    const endRow = rows?.indexAtOffset(endY) ?? Math.floor(endY / 20);
    const endCol = cols?.indexAtOffset(endX) ?? Math.floor(endX / 62);
    return {
        row, col, endRow, endCol,
        dy: y - (rows?.prefixSum(row) ?? row * 20),
        dx: x - (cols?.prefixSum(col) ?? col * 62),
        endDy: endY - (rows?.prefixSum(endRow) ?? endRow * 20),
        endDx: endX - (cols?.prefixSum(endCol) ?? endCol * 62),
    };
}
