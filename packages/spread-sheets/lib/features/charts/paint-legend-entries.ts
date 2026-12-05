import type { Chart } from './chart.ts';
import type { PaintGroup, PaintModel } from './paint-model.ts';
import { resolveChartColor } from './colors-resolve.ts';
import type { JsonRecord } from './types.ts';
import { autoTrendlineName } from './trendlines.ts';
import { dashArray } from './paint-decoration-dash.ts';

export function legendEntriesFor(
  chart: Chart,
  model: PaintModel,
): LegendEntry[] {
  const entries: LegendEntry[] = [];
  const pieGroup = model.groups.find(
    (g) => g.kind === 'pie' || g.kind === 'doughnut',
  );
  if (pieGroup) {
    const palette: string[] = chart._space.colorScheme?.[1] ?? [];
    pieGroup.categories.forEach((label, index) =>
      entries.push({
        name: String(label),
        color: resolveChartColor(
          palette[index % palette.length] ?? 'accent 1 0',
          chart._sheet,
          '#4472c4',
        ),
        kind: pieGroup.kind,
        chartType: pieGroup.chartType,
        hasMarker: false,
      }),
    );
    return entries;
  }
  for (const group of model.groups) {
    // Clustered bar charts list the series in slot order (top slot first =
    // last series); stacked bars keep the creation order (trial-measured).
    const order =
      group.horizontal && group.kind === 'bar' && !group.stacked
        ? [...group.series].reverse()
        : group.series;
    order.forEach((ser, index) => {
      entries.push({
        name: ser.name || `Series ${index + 1}`,
        color: ser.color,
        kind: group.kind,
        chartType: group.chartType,
        hasMarker: !!ser.marker,
      });
      // Trial (TASK 92 probe): each trendline follows its series with a dashed
      // swatch and the (auto-generated) trendline name.
      for (const trendline of ser.trendlines ?? []) {
        const ln: JsonRecord | undefined = trendline.spPr?.ln;
        entries.push({
          name:
            trendline.name !== undefined
              ? String(trendline.name)
              : autoTrendlineName(
                  Number(trendline.trendlineType ?? 1),
                  trendline.period,
                  ser.name,
                ),
          color:
            resolveChartColor(
              ln?.solidFill ?? 'accent 1 0',
              chart._sheet,
              '#4472c4',
            ) ?? '#4472c4',
          kind: group.kind,
          chartType: group.chartType,
          hasMarker: false,
          dash: dashArray(ln?.prstDash),
        });
      }
    });
  }
  return entries;
}

export interface LegendEntry {
  name: string;
  color: string | null;
  kind: PaintGroup['kind'];
  chartType: number;
  hasMarker: boolean;
  dash?: number[];
}
