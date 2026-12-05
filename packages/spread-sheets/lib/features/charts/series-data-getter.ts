import type { JsonRecord } from './types.ts';
import { LAYOUT_PUBLIC_TYPE } from './data-charts.ts';
import { colorObjectToGetter } from './tokens.ts';
import { DEFAULT_COLOR_LIST } from './color-schemes.ts';
import type { ChartLike } from './series-model.ts';

function dataSeriesColor(
  ser: JsonRecord,
  layoutId: number,
  list: string[],
  index: number,
): string {
  if (ser.spPr?.solidFill) return colorObjectToGetter(ser.spPr.solidFill);
  return layoutId === 22 ? 'auto' : (list[index % list.length] ?? list[0]);
}

function dataSeriesBorder(layoutId: number, pieLike: boolean): JsonRecord {
  if (layoutId === 22)
    return { color: 'auto', transparency: 0, lineType: 0, width: 0 };
  if (pieLike)
    return {
      color: 'rgb(255,255,255)',
      transparency: 0,
      lineType: 0,
      width: 2,
    };
  return { color: 'rgb(0,0,0)', transparency: 0, lineType: 0, width: 0 };
}

/**
 * Series getter for the DataCharts types (53..59, trial-measured): the view
 * carries the `formulaObj` refs, the public type, type-specific extras
 * (`gapWidth`/`showConnectorLines`/`subtotals` for waterfall and funnel,
 * category `dataPoints` for sunburst/treemap) and no `smooth`/`symbol`.
 */
export function dataSeriesGetter(
  chart: ChartLike,
  region: JsonRecord,
  ser: JsonRecord,
  points = 0,
): JsonRecord {
  const layoutId = Number(ser.layoutId);
  const publicType = LAYOUT_PUBLIC_TYPE[layoutId] ?? 0;
  const list: string[] = chart._space.colorScheme?.[1]?.length
    ? chart._space.colorScheme[1]
    : DEFAULT_COLOR_LIST;
  const idx = Number(ser.dataId?.val ?? 0);
  const pieLike = layoutId === 20 || layoutId === 21;
  const axes: JsonRecord[] = chart._space.chart.plotArea.axes ?? [];
  const catAxis = axes.find((a) => a.catScaling) ?? {};
  const out: JsonRecord = {
    name: ser.tx?.txData?.f?.formula ?? '',
    xValues: ser.formulaObj?.strDim ?? '',
    yValues: ser.formulaObj?.numDim === undefined ? '' : ser.formulaObj.numDim,
    chartType: publicType,
    axisGroup: 0,
    backColor: dataSeriesColor(ser, layoutId, list, idx),
    backColorTransparency: 0,
    border: dataSeriesBorder(layoutId, pieLike),
    errorBars: null,
    trendlines: null,
    dataLabels: pieLike
      ? {
          showValue: false,
          showSeriesName: false,
          showCategoryName: true,
          position: 2,
          format: 'General',
          separator: ', ',
          numberFormatLinked: true,
          color: 'rgb(255,255,255)',
          transparency: 0,
          fontFamily: 'Calibri',
          fontSize: 13.33,
          fontBold: false,
          backColor: '',
          backColorTransparency: 0,
          borderColor: '',
          borderColorTransparency: 0,
        }
      : {
          showValue: false,
          showSeriesName: false,
          showCategoryName: false,
          showDataLabelsRange: false,
        },
    dataPoints: {},
    plotVisibleOnly:
      chart._ignoreHidden !== undefined
        ? !!chart._ignoreHidden
        : !!chart._space.chart.plotVisOnly,
  };
  if (layoutId === 17 || layoutId === 22)
    out.gapWidth = Number(catAxis.catScaling?.gapWidth ?? 0);
  if (layoutId === 22) {
    out.showConnectorLines =
      ser.layoutPr?.visibility?.connectorLines !== '0' &&
      ser.layoutPr?.visibility?.connectorLines !== false;
    out.subtotals = [];
  }
  if (pieLike) {
    const palette = DEFAULT_COLOR_LIST;
    for (let i = 0; i < points; i++) {
      const dp = (ser.dataPt ?? []).find(
        (p: JsonRecord) => Number(p.idx) === i,
      );
      out.dataPoints[String(i)] = {
        backColor: dp?.spPr?.solidFill
          ? colorObjectToGetter(dp.spPr.solidFill)
          : (palette[i % palette.length] ?? 'accent 1 0'),
        backColorTransparency: 0,
        border: {
          color: 'rgb(255,255,255)',
          transparency: 0,
          width: 2,
          lineType: 0,
        },
        invertIfNegative: false,
      };
    }
  }
  return out;
}
