import type { DataChart } from './data-chart.ts';
import { datachartState } from './datachart-state.ts';

export function shiftChartAxis(receiver: DataChart, axis: 'row' | 'col', index: number, amount: number, remove: boolean): void {
    const state = datachartState(receiver);
    const layout = axis === 'row' ? state._rows() : state._cols();
    if (!layout) return;
    const start = axis === 'row' ? Number(state.props.y) : Number(state.props.x);
    const startKey = axis === 'row' ? 'y' : 'x';
    const a = state._derived();
    const anchorIndex = axis === 'row' ? a.row : a.col;
    const offset = axis === 'row' ? a.dy : a.dx;
    const shifted = remove
        ? (anchorIndex >= index + amount ? anchorIndex - amount : anchorIndex >= index ? index : anchorIndex)
        : (anchorIndex >= index ? anchorIndex + amount : anchorIndex);
    state._setPixel(startKey as 'x', (layout.prefixSum(shifted) ?? shifted * (axis === 'row' ? 20 : 62)) + offset);
    void start;
}
