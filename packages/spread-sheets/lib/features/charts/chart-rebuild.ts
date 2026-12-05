import { DEFAULT_COLOR_LIST } from './color-schemes.ts';
import { buildChartSpace } from './chart-space.ts';
import { parseRanges } from './refs.ts';
import type { Chart } from './chart.ts';
import { chartState } from './chart-state.ts';

export function rebuildChartSpace(
  receiver: Chart,
  colorScheme?: [number, string[]],
): void {
  const state = chartState(receiver);
  /* TASK 109: a `Sheet!A1`-qualified dataRange keeps its OWN sheet (moved charts). */
  const sheetName =
    parseRanges(String(state._normalizedDataRange()))[0]?.sheet ??
    state._sheet?.name() ??
    'Sheet1';
  state._space = buildChartSpace(
    {
      chartType: Number(state.props.chartType),
      dataRange: state._normalizedDataRange(),
      sheetName,
      orientation: Number(state.props.dataOrientation),
      name: String(state.name()),
      explicitOrientation: !!state.props.explicitOrientation,
    },
    colorScheme ?? [0, [...DEFAULT_COLOR_LIST]],
    state._sheet,
  );
}
