import type { Recorder } from './sparkline-ex-recorder-types.ts';
import { flatAt, numericOf, scalarAt } from './sparkline-ex-slots.ts';
import { missing } from './sparkline-ex-recorder-types.ts';
import {
  percentile,
  populationDeviation,
  histogramBins,
  spreadFrequencies,
} from './sparkline-ex-statistics.ts';
export const distributionRecorders: Record<string, Recorder> = {
  BOXPLOTSPARKLINE: (slots) => {
    const points = flatAt(slots, 0);
    const numeric = numericOf(points);
    const sorted = [...numeric].sort((a, b) => a - b);
    return {
      points,
      boxPlotClass: missing(scalarAt(slots, 1)),
      showAverage: missing(scalarAt(slots, 2)),
      scaleStart: missing(scalarAt(slots, 3)),
      scaleEnd: missing(scalarAt(slots, 4)),
      acceptableStart: missing(scalarAt(slots, 5)),
      acceptableEnd: missing(scalarAt(slots, 6)),
      colorScheme: missing(scalarAt(slots, 7)),
      style: missing(scalarAt(slots, 8)),
      vertical: missing(scalarAt(slots, 9)),
      q1: percentile(sorted, 0.25),
      q3: percentile(sorted, 0.75),
      median: percentile(sorted, 0.5),
      perc02: percentile(sorted, 0.02),
      perc09: percentile(sorted, 0.09),
      perc10: percentile(sorted, 0.1),
      perc90: percentile(sorted, 0.9),
      perc91: percentile(sorted, 0.91),
      perc98: percentile(sorted, 0.98),
      stDev: populationDeviation(numeric),
    };
  },
  HISTOGRAMSPARKLINE: (slots) => ({
    barColor: scalarAt(slots, 5) ?? '#5B9BD5',
    barWidth: scalarAt(slots, 4) ?? 1,
    continuous: scalarAt(slots, 1) ?? true,
    edgeColor: scalarAt(slots, 8) ?? '#C0C0C0',
    labelColor: scalarAt(slots, 7) ?? '#000000',
    labelFontStyle: missing(scalarAt(slots, 6)),
    paintLabel: scalarAt(slots, 2) ?? false,
    values: histogramBins(flatAt(slots, 0), scalarAt(slots, 3)),
  }),
  SCATTERSPARKLINE: (slots) => ({
    color1: missing(scalarAt(slots, 15)),
    color2: missing(scalarAt(slots, 16)),
    dash: missing(scalarAt(slots, 17)),
    drawLines: missing(scalarAt(slots, 14)),
    drawSymbol: missing(scalarAt(slots, 13)),
    hLine: missing(scalarAt(slots, 6)),
    maxX: missing(scalarAt(slots, 3)),
    maxY: missing(scalarAt(slots, 5)),
    minX: missing(scalarAt(slots, 2)),
    minY: missing(scalarAt(slots, 4)),
    points1: slots.rows(0) ?? [],
    points2: slots.rows(1) ?? [],
    tags: missing(scalarAt(slots, 12)),
    vLine: missing(scalarAt(slots, 7)),
    xMaxZone: missing(scalarAt(slots, 9)),
    xMinZone: missing(scalarAt(slots, 8)),
    yMaxZone: missing(scalarAt(slots, 11)),
    yMinZone: missing(scalarAt(slots, 10)),
  }),
  SPREADSPARKLINE: (slots) => ({
    colorScheme: missing(scalarAt(slots, 5)),
    scaleEnd: missing(scalarAt(slots, 3)),
    scaleStart: missing(scalarAt(slots, 2)),
    showAverage: missing(scalarAt(slots, 1)),
    spreadData: spreadFrequencies(flatAt(slots, 0)),
    style: missing(scalarAt(slots, 4)),
    vertical: missing(scalarAt(slots, 6)),
  }),
};
