import type { JsonRecord } from './types.ts';
import type { PaintModelState } from './paint-model-state.ts';
import type { PaintModel } from './paint-model-types.ts';
import { computeScale } from './scale.ts';

export function finishPaintModel(
  space: JsonRecord,
  state: PaintModelState,
): PaintModel {
  if (Number.isNaN(state.dataMax)) {
    state.dataMax = 1;
  }
  const forced = {
    // 100%-stacked charts always span exactly 0..100 on the value axis (trial).
    min:
      state.primaryValueAxis.scaling?.min ??
      (state.primaryPercent ? 0 : undefined),
    max:
      state.primaryValueAxis.scaling?.max ??
      (state.primaryPercent ? 100 : undefined),
    majorUnit: state.primaryValueAxis.majorUnit,
  };
  const horizontalBar = state.model.some(
    (g) => g.kind === 'bar' && g.horizontal && g.axisGroup === 0,
  );
  const scale = computeScale(
    Number.isNaN(state.dataMin) ? 0 : state.dataMin,
    state.dataMax,
    {
      ...forced,
      exactMax: state.scatter || state.radar || state.secondaryStockSeen,
      exactTop: state.primaryAreaStacked,
      // Horizontal bar axes use ~9 gridline steps (deciles appear on the
      // 0..100 percent axis; the interval pad below rounds to whole tens).
      targetIntervals: horizontalBar ? 9 : 5,
      // Horizontal bar axes always span a full multiple of 10 gridline steps
      // (0..10 for clustered 0..8, 0..20 step 2 for stacked totals 16).
      ...(horizontalBar ? { padToIntervals: 10 } : {}),
    },
  );
  const xScale = Number.isNaN(state.xMax)
    ? scale
    : computeScale(Math.min(0, state.xMin), state.xMax, {
        exactMax: true,
        scatterX: state.scatter,
      });
  const secondaryValueAxis = state.model.some(
    (g) => g.axisGroup !== 0 && g.kind !== 'pie' && g.kind !== 'doughnut',
  )
    ? ((space.chart.plotArea.axes ?? []).find(
        (a: JsonRecord) =>
          Number(a.AxisGroup) === 1 && Number(a.axisType) !== 0,
      ) ?? {})
    : null;
  let secondaryScale: PaintModel['secondaryScale'];
  if (secondaryValueAxis) {
    secondaryScale = computeScale(
      state.secMin,
      Number.isNaN(state.secMax) ? 1 : state.secMax,
      { targetIntervals: 5, exactMax: true },
    );
  }
  return {
    groups: state.model,
    scale,
    xScale,
    valueAxis: state.primaryValueAxis,
    categoryAxis: state.primaryCategoryAxis,
    secondaryScale,
    secondaryValueAxis,
    bubbleMax: Number.isNaN(state.bubbleMax) ? undefined : state.bubbleMax,
  };
}
