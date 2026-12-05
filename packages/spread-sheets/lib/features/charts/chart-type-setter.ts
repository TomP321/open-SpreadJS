import type { Chart } from './chart.ts';
import { chartState } from './chart-state.ts';

export function chartTypeValue<T extends Chart>(
  receiver: T,
  value?: number,
): number | T {
  const state = chartState(receiver);
  if (value === undefined)
    return state._typeBroken ? 0 : Number(state.props.chartType);
  // Trial: `combo` is a placeholder enum member, never settable.
  if (Number(value) === 0) throw new Error('Can not set combo chart type!');
  state.props.chartType = Number(value);
  state._typeBroken = false;
  const scheme: [number, string[]] | undefined = state._space.colorScheme;
  state._rebuildSpace(scheme);
  state._changed();
  return receiver;
}
