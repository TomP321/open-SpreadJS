import { rebuildRefs } from './chart-space.ts';
import { parseRanges } from './refs.ts';
import type { Chart } from './chart.ts';
import { chartState } from './chart-state.ts';

export function switchChartOrientation(receiver: Chart): boolean {
  const state = chartState(receiver);
  if (state._manualSeries) return false;
  state.props.dataOrientation =
    Number(state.props.dataOrientation) === 1 ? 0 : 1;
  const sheetName =
    parseRanges(state._normalizedDataRange())[0]?.sheet ??
    state._sheet?.name() ??
    'Sheet1';
  // Rebuilt series carry no spPr (the palette colour stays implicit).
  // The trial keeps the SWITCHED orientation (trial probe `.probe/t54/sweep-chart-r5c.log`
  // axis-scale/orientation-switch: $B$1..$D$1 column series on the 3x3 fixture), so state
  // rebuild must treat it as an explicit orientation.
  rebuildRefs(
    state._space,
    {
      chartType: Number(state.props.chartType),
      dataRange: state._normalizedDataRange(),
      sheetName,
      orientation: Number(state.props.dataOrientation),
      name: String(state.name()),
      explicitOrientation: true,
    },
    false,
  );
  state._changed();
  return true;
}
