import type { JsonRecord } from './types.ts';
import { GroupType, metaFor } from './types.ts';
import type { ChartLike } from './series-model.ts';
import { groupsOf, axisGroupOf } from './series-model.ts';

export function reindexOrders(chart: ChartLike): void {
  let order = 0;
  for (const group of groupsOf(chart))
    for (const ser of group.ser ?? []) ser.order = order++;
}

/** Find the group that should host `chartType` + `axisGroup`, creating it when needed. */
export function targetGroup(
  chart: ChartLike,
  chartType: number,
  axisGroup: number,
): JsonRecord {
  const meta = metaFor(chartType);
  const groups = groupsOf(chart);
  const existing: JsonRecord | undefined = groups.find(
    (g: JsonRecord) =>
      g.chartType === meta.group &&
      (meta.group !== GroupType.bar || g.barDir === meta.barDir) &&
      axisGroupOf(chart, g) === axisGroup,
  );
  if (existing) return existing;
  const space = chart._space;
  const axes: JsonRecord[] = space.chart.plotArea.axes ?? [];
  let axIds: number[];
  if (axisGroup === 1) {
    const next =
      (axes.reduce((max, a) => Math.max(max, Number(a.axId ?? 0)), 0) ||
        90000000) + 11;
    const cat: JsonRecord | null = meta.hasAxes
      ? {
          ...(axes.find(
            (a) => Number(a.AxisGroup) === 0 && Number(a.axisType) === 0,
          ) ?? {}),
          axId: next,
          AxisGroup: 1,
          axPos: 3,
        }
      : null;
    const val: JsonRecord | null = meta.hasAxes
      ? {
          ...(axes.find(
            (a) => Number(a.AxisGroup) === 0 && Number(a.axisType) === 3,
          ) ?? {}),
          axId: next + 1,
          AxisGroup: 1,
          axPos: 2,
        }
      : null;
    if (cat && val) {
      cat.crossAx = val.axId;
      val.crossAx = cat.axId;
      cat.delete = true;
      delete val.majorGridlines;
      val.crosses = 2;
      axes.push(cat, val);
    }
    axIds = meta.hasAxes ? [next, next + 1] : [];
  } else {
    axIds = axes.length
      ? [
          axes[0].axId,
          (axes.find((a) => Number(a.axisType) === 3) ?? axes[0]).axId,
        ]
      : [];
  }
  const group: JsonRecord = { chartType: meta.group };
  switch (meta.group) {
    case GroupType.bar:
      Object.assign(group, {
        axId: axIds,
        barDir: meta.barDir,
        grouping: meta.grouping,
        gapWidth: meta.gapWidth,
        varyColors: false,
        overlap: meta.overlap,
      });
      break;
    case GroupType.line:
      Object.assign(group, {
        axId: axIds,
        grouping: meta.grouping ?? 1,
        varyColors: false,
        smooth: false,
        marker:
          meta.marker !== null &&
          meta.marker !== undefined &&
          meta.marker.symbol !== 4,
      });
      break;
    case GroupType.area:
      Object.assign(group, {
        axId: axIds,
        grouping: meta.grouping ?? 1,
        varyColors: false,
      });
      break;
    case GroupType.scatter:
      Object.assign(group, {
        axId: axIds.slice().reverse(),
        scatterStyle: meta.scatterStyle ?? 2,
        varyColors: false,
      });
      break;
    case GroupType.radar:
      Object.assign(group, {
        axId: axIds,
        radarStyle: meta.radarStyle ?? 1,
        varyColors: false,
      });
      break;
    case GroupType.bubble:
      Object.assign(group, {
        axId: axIds.slice().reverse(),
        varyColors: false,
        bubbleScale: 100,
        sizeRepresents: 0,
      });
      break;
    default:
      Object.assign(group, { varyColors: true, firstSliceAng: 0 });
  }
  if (meta.group === GroupType.doughnut) group.holeSize = 75;
  group.ser = [];
  groups.push(group);
  return group;
}
