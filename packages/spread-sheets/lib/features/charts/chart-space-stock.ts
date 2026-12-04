import type { JsonRecord } from './types.ts';
import type { BuildInput } from './chart-space-input.ts';
import { categoryAxis, valueAxis, defaultTitle, defaultLegend } from './defaults.ts';
import { buildGroup } from './chart-space-group.ts';

export function buildStockChartSpace(space: JsonRecord, input: BuildInput, refs: JsonRecord[], axIds: number[], axes: JsonRecord[]): JsonRecord | undefined {
  const kind = Number(input.chartType);
  /* Trial (TASK 75 r5 probe `.probe/t75r5/p4.json`, all four stock types over 1..5 data
   * columns): the number of SERIES must match the stock family EXACTLY — HLC accepts 3,
   * OHLC and VHLC 4, VOHLC 5; more or fewer columns all throw. */
  const need = kind === 49 ? 3 : kind === 50 ? 4 : kind === 51 ? 4 : 5;
  if (refs.length !== need) {
    const order = kind === 49
      ? 'high price, low price, closing price'
      : kind === 50
        ? 'opening price, high price, low price, closing price'
        : kind === 51
          ? 'volume traded, high price, low price, closing price'
          : 'volume traded, opening price, high price, low price, closing price';
    throw new Error(`To create this stock chart, arrange the data on your sheet in this order: ${order}. Use dates or stock names as labels.`);
  }
  if (kind === 51 || kind === 52) {
    // The generic block above already pushed the primary cat+value pair;
    // add the secondary pair (trial: deleted secondary category axis + a
    // secondary value axis on the right with `crosses:2`, no gridlines).
    const secCat = categoryAxis(axIds[2], axIds[3], 3);
    secCat.AxisGroup = 1;
    secCat.delete = true;
    const secVal = valueAxis(axIds[3], axIds[2], );
    secVal.axPos = 2;
    secVal.AxisGroup = 1;
    secVal.crosses = 2;
    delete secVal.majorGridlines;
    axes.push(secCat, secVal);
    const barGroup = buildGroup({ ...input, chartType: 12 }, refs.slice(0, 1), [axIds[0], axIds[1]]);
    const stockGroup = buildGroup(input, refs.slice(1), [axIds[2], axIds[3]], refs[0] ? 1 : 0);
    space.chart = {
      title: defaultTitle(),
      autoTitleDeleted: false,
      plotArea: { axes, chartGroups: [barGroup, stockGroup], spPr: { noFill: true } },
      legend: defaultLegend(4),
      plotVisOnly: true,
      dispBlanksAs: 1,
      dispNaAsBlank: false,
    };
    return space;
  }
}
