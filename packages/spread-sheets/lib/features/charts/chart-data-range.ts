import { rebuildRefs } from './chart-space.ts';
import { parseRanges } from './refs.ts';
import type { Chart } from './chart.ts';
import { chartState } from './chart-state.ts';

export function chartDataRange<T extends Chart>(
  receiver: T,
  value?: string,
): string | T {
  const state = chartState(receiver);
  if (value === undefined) {
    // The trial's dataRange getter breaks once the series list was mutated
    // (it JSON-parses an internal cache that the series ops clear).
    if (state._rangeBroken) throw new Error('"undefined" is not valid JSON');
    return state._normalizedDataRange();
  }
  state.props.dataRange = String(value);
  const sheetName =
    parseRanges(state._normalizedDataRange())[0]?.sheet ??
    state._sheet?.name() ??
    'Sheet1';
  rebuildRefs(
    state._space,
    {
      chartType: Number(state.props.chartType),
      dataRange: state._normalizedDataRange(),
      sheetName,
      orientation: Number(state.props.dataOrientation),
      name: String(state.name()),
    },
    true,
    state._sheet,
  );
  state._changed();
  return receiver;
}
