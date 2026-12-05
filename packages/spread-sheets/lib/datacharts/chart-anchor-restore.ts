import type { AnchorSnapshot } from './chart-anchor-types.ts';
import type { DataChart } from './data-chart.ts';
import { datachartState } from './datachart-state.ts';

export function restoreChartAnchors(
  receiver: DataChart,
  value: AnchorSnapshot,
): void {
  const state = datachartState(receiver);
  const rows = state._rows(),
    cols = state._cols();
  const x = (cols?.prefixSum(value.col) ?? value.col * 62) + value.dx;
  const y = (rows?.prefixSum(value.row) ?? value.row * 20) + value.dy;
  const right =
    (cols?.prefixSum(value.endCol) ?? value.endCol * 62) + value.endDx;
  const bottom =
    (rows?.prefixSum(value.endRow) ?? value.endRow * 20) + value.endDy;
  Object.assign(state.props, {
    x,
    y,
    width: Math.max(1, right - x),
    height: Math.max(1, bottom - y),
  });
}
