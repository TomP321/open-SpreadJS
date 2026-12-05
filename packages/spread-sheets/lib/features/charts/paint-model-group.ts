import type { Worksheet } from '../../worksheet.ts';
import type { JsonRecord } from './types.ts';
import type { ChartLike } from './series.ts';
import type { PaintGroup, PaintSeries } from './paint-model-types.ts';
import type { PaintModelState } from './paint-model-state.ts';
import { groupStacking } from './types.ts';
import { resolveRefValues, resolveRefCategories } from './data.ts';
import { buildPaintSeries } from './paint-model-series.ts';

function kindOf(groupType: number): PaintGroup['kind'] {
  switch (groupType) {
    case 6:
      return 'bar';
    case 8:
      return 'line';
    case 4:
      return 'area';
    case 1:
      return 'scatter';
    case 2:
      return 'radar';
    case 3:
      return 'bubble';
    case 0:
      return 'stock';
    case 10:
      return 'pie';
    case 12:
      return 'doughnut';
    default:
      return 'other';
  }
}

function axisFor(
  space: JsonRecord,
  group: JsonRecord,
  value: boolean,
): JsonRecord {
  const axes: JsonRecord[] = space.chart.plotArea.axes ?? [];
  const axId = (group.axId ?? [])[value ? 1 : 0];
  return (
    axes.find((a) => a.axId === axId) ??
    axes.find((a) => (Number(a.axisType) === 3) === value) ??
    {}
  );
}

export function collectPaintGroup(
  chart: ChartLike,
  sheet: Worksheet,
  space: JsonRecord,
  group: JsonRecord,
  blanksAs: number,
  state: PaintModelState,
): void {
  const kind = kindOf(Number(group.chartType));
  if (kind === 'other') return;
  const stacking = groupStacking(
    Number(group.chartType),
    Number(group.grouping ?? 1),
    Number(group.overlap ?? 0),
  );
  const pieLike = kind === 'pie' || kind === 'doughnut';
  const seriesDefs: JsonRecord[] =
    pieLike && kind === 'pie'
      ? (group.ser ?? []).slice(0, 1)
      : (group.ser ?? []);
  // Trial: a stock group on the secondary axis (VHLC/VOHLC volume split)
  // feeds only the secondary scale, never the primary one.
  const secondaryStock =
    kind === 'stock' &&
    Number(axisFor(space, group, true).AxisGroup ?? 0) !== 0;
  const categories = seriesDefs.length
    ? resolveRefCategories(
        sheet,
        (seriesDefs[0].cat?.strRef ?? seriesDefs[0].cat?.numRef ?? {}).f ?? '',
      )
    : [];
  const paintSeries: PaintSeries[] = seriesDefs.map((ser) =>
    buildPaintSeries(chart, sheet, group, ser, blanksAs, secondaryStock, state),
  );
  // Stacked (non-percent) groups scale to the largest per-category total,
  // not the max point; percent groups pin the axis to 0..100 elsewhere.
  if (stacking.stacked && !stacking.percent) {
    const catCount = Math.max(1, categories.length);
    for (let i = 0; i < catCount; i++) {
      let total = 0;
      for (const ser of paintSeries) total += Math.abs(ser.values[i] ?? 0);
      state.dataMax = Number.isNaN(state.dataMax)
        ? total
        : Math.max(state.dataMax, total);
    }
  }
  if (!pieLike && (kind === 'scatter' || kind === 'bubble')) {
    // text x-values fall back to 1-based positions (trial behaviour).
    for (const ser of seriesDefs) {
      const raw = resolveRefValues(
        sheet,
        (ser.xVal?.numRef ?? {}).f ?? '',
        blanksAs,
      );
      if (raw.every((v) => v === null)) {
        const cats = resolveRefCategories(
          sheet,
          (ser.xVal?.numRef ?? {}).f ?? '',
        );
        const fallback = cats.map((_, i) => i + 1);
        paintSeries[seriesDefs.indexOf(ser)].valuesFallbackX = fallback;
        for (const value of fallback) {
          state.xMin = Math.min(state.xMin, value);
          state.xMax = Number.isNaN(state.xMax)
            ? value
            : Math.max(state.xMax, value);
        }
      }
    }
    state.scatter = true;
  }
  if (kind === 'radar') state.radar = true;
  const entry: PaintGroup = {
    kind,
    chartType: Number(group.chartType),
    stacked: stacking.stacked,
    percent: stacking.percent,
    horizontal: Number(group.barDir ?? 1) === 0,
    gapWidth: Number(group.gapWidth ?? 150) / 100,
    overlap: Number(group.overlap ?? 0) / 100,
    holeSize: Number(group.holeSize ?? 75) / 100,
    firstSliceAng: Number(group.firstSliceAng ?? 0),
    series: paintSeries,
    categories,
    axisGroup: Number(axisFor(space, group, true).AxisGroup ?? 0),
  };
  state.model.push(entry);
  state.secondaryStockSeen = state.secondaryStockSeen || secondaryStock;
  if (Number(entry.axisGroup) === 0) {
    state.primaryValueAxis = axisFor(space, group, true);
    state.primaryCategoryAxis = axisFor(space, group, false);
    if (!pieLike) {
      if (entry.percent) state.primaryPercent = true;
      if (kind === 'area' && entry.stacked) state.primaryAreaStacked = true;
    }
  } else if (!pieLike) {
    for (const ser of paintSeries)
      for (const v of ser.values) {
        if (v === null) continue;
        state.secMin = Math.min(state.secMin, v);
        state.secMax = Number.isNaN(state.secMax)
          ? v
          : Math.max(state.secMax, v);
      }
  }
}
