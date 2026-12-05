import type { Worksheet } from '../../worksheet.ts';
import type { JsonRecord } from './types.ts';
import type { BuildInput } from './chart-space-input.ts';
import { metaFor, GroupType } from './types.ts';
import {
  categoryAxis,
  chartSpaceDefaults,
  defaultLegend,
  defaultTitle,
  makeAxisIds,
  scatterValueAxis,
  valueAxis,
} from './defaults.ts';
import { parseRanges } from './refs.ts';
import { isDataChartType, buildDataChartSpace } from './data-charts.ts';
import { DEFAULT_COLOR_LIST } from './color-schemes.ts';
import { bubbleRefsFor } from './chart-space-bubble-refs.ts';
import { refsFor } from './chart-space-refs.ts';
import { buildGroup } from './chart-space-group.ts';
import { buildStockChartSpace } from './chart-space-stock.ts';

/** Creates a full chartSpace model (trial default styles included). */
export function buildChartSpace(
  input: BuildInput,
  colorScheme?: [number, string[]],
  sheet?: Worksheet,
): JsonRecord {
  if (isDataChartType(input.chartType)) {
    return buildDataChartSpace(
      { ...input, colorSchemeList: colorScheme?.[1] },
      sheet,
    );
  }
  const space = chartSpaceDefaults();
  space.colorScheme = [0, [...DEFAULT_COLOR_LIST]];
  if (colorScheme)
    space.colorScheme = [
      Number(colorScheme[0]) || 0,
      [...(colorScheme[1] ?? [])],
    ];
  const rect = parseRanges(input.dataRange)[0];
  const axIds = makeAxisIds();
  const meta = metaFor(input.chartType);
  const axes: JsonRecord[] = [];
  if (meta.hasAxes) {
    if (meta.group === GroupType.scatter || meta.group === GroupType.bubble) {
      // Trial: the scatter/bubble x-axis has no gridlines; both axes numeric.
      const xAxis = scatterValueAxis(axIds[2], axIds[1], 0);
      delete xAxis.majorGridlines;
      const yAxis = valueAxis(axIds[1], axIds[2]);
      if (meta.group === GroupType.scatter) yAxis.crossBetween = 1;
      axes.push(xAxis, yAxis);
    } else if (meta.group === GroupType.radar) {
      // Trial: the radar value axis line is invisible (`ln {noFill:true}`).
      const yAxis = valueAxis(axIds[1], axIds[0]);
      yAxis.spPr = { ln: { noFill: true } };
      axes.push(categoryAxis(axIds[0], axIds[1], 0), yAxis);
    } else {
      axes.push(
        categoryAxis(
          axIds[0],
          axIds[1],
          meta.group === GroupType.bar && meta.barDir === 0 ? 1 : 0,
        ),
        valueAxis(axIds[1], axIds[0]),
      );
    }
  }
  let refs: JsonRecord[] = [];
  if (rect) {
    refs =
      meta.group === GroupType.bubble
        ? bubbleRefsFor(rect, input.sheetName, input.orientation)
        : refsFor(
            rect,
            input.sheetName,
            input.orientation,
            sheet,
            input.explicitOrientation,
          );
  }
  // Stock families (trial-measured): validation + VHLC/VOHLC split into a
  // volume BAR group (primary axis) + a stock group on a secondary pair.
  if (meta.group === GroupType.stock && rect) {
    const stockSpace = buildStockChartSpace(space, input, refs, axIds, axes);
    if (stockSpace) return stockSpace;
  }
  const groups = rect ? [buildGroup(input, refs, axIds)] : [];
  space.chart = {
    title: defaultTitle(),
    autoTitleDeleted: false,
    // Freshly created charts answer `spPr: {noFill:true}` only (trial probe, TASK 75 r3):
    // the `ln` marker comes from a deferred layout pass (or a reload), never at creation.
    plotArea: {
      ...(meta.hasAxes ? { axes } : {}),
      chartGroups: groups,
      spPr: { noFill: true },
    },
    legend: defaultLegend(meta.defaultLegendPos ?? 4),
    plotVisOnly: true,
    // Area and stacked-line charts default to the "zero" blank policy (trial).
    dispBlanksAs: meta.dispBlanksAs ?? (meta.group === GroupType.area ? 2 : 1),
    dispNaAsBlank: false,
  };
  return space;
}
