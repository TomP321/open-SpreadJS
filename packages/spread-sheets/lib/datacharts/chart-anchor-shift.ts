import type { DataChart } from './data-chart.ts';
import { datachartState } from './datachart-state.ts';

export function shiftChartAxis(receiver: DataChart, axis: 'row' | 'col', index: number, amount: number, remove: boolean): void {
    const state = datachartState(receiver);
    const layout = axis === 'row' ? state._rows() : state._cols();
    if (!layout) return;
    const start = axis === 'row' ? Number(state.props.y) : Number(state.props.x);
    const startKey = axis === 'row' ? 'y' : 'x';
    const anchor = state._derived();
    const anchorIndex = axis === 'row' ? anchor.row : anchor.col;
    const offset = axis === 'row' ? anchor.dy : anchor.dx;
    let shifted = anchorIndex;
    if (remove) {
        if (anchorIndex >= index + amount) shifted = anchorIndex - amount;
        else if (anchorIndex >= index) shifted = index;
    } else if (anchorIndex >= index) shifted = anchorIndex + amount;
    state._setPixel(startKey, (layout.prefixSum(shifted) ?? shifted * (axis === 'row' ? 20 : 62)) + offset);
    void start;
}
