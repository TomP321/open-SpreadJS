import type { JsonRecord } from './types.ts';
import { buildDataLabelEntry, typeDefaultLabelPosition } from './dlabels.ts';
import { flattenSeries } from './series.ts';
import { colorText } from './chart-colors.ts';
import type { Chart } from './chart.ts';
import { chartState } from './chart-state.ts';

export function chartDataLabelStyle<T extends Chart>(
  receiver: T,
  value?: JsonRecord,
): JsonRecord | T {
  const state = chartState(receiver);
  const sers = flattenSeries(state);
  if (value === undefined) {
    const first = sers.find((entry) => entry.ser.dLbls);
    const dl0: JsonRecord | undefined = sers[0]?.ser.dataLabels;
    if (dl0 && sers[0].group.plotSurface !== undefined) {
      // DataCharts: the getter mirrors the first series' label template.
      return {
        showValue: false,
        showSeriesName: false,
        showCategoryName: !!dl0.visibility?.categoryName,
        position: Number(dl0.dLblPos ?? 2),
        format: dl0.numFmt?.formatCode ?? 'General',
        separator: dl0.separator ?? ', ',
        numberFormatLinked: dl0.numFmt?.sourceLinked !== false,
        color: 'rgb(255,255,255)',
        transparency: 0,
        fontFamily: 'Calibri',
        fontSize: 13.33,
        fontBold: false,
        backColor: '',
        backColorTransparency: 0,
        borderColor: '',
        borderColorTransparency: 0,
      };
    }
    const pie =
      Number(state.props.chartType) === 10 ||
      Number(state.props.chartType) === 3;
    if (!first) {
      const minimal: JsonRecord = {
        showValue: false,
        showSeriesName: false,
        showCategoryName: false,
        showDataLabelsRange: false,
      };
      if (pie) minimal.showPercentage = false;
      return minimal;
    }
    const out: JsonRecord = first.ser.dLbls;
    const rPr: JsonRecord = out.txPr?.p?.[0]?.elements?.[0]?.rPr ?? {};
    const result: JsonRecord = {
      showValue: !!out.showVal,
      showSeriesName: !!out.showSerName,
      showCategoryName: !!out.showCatName,
      position: Number(
        out.dLblPos ?? typeDefaultLabelPosition(Number(state.props.chartType)),
      ),
      format: out.numFmt?.formatCode ?? 'General',
      separator: out.separator ?? ', ',
      numberFormatLinked: out.numFmt?.sourceLinked !== false,
      showDataLabelsRange: false,
      dataLabelsRange: '',
      color: rPr.solidFill?.srgbClr
        ? colorText(rPr.solidFill)
        : 'rgb(89,89,89)',
      transparency: 0,
      fontFamily: 'Calibri',
      fontSize: Number(rPr.sz ?? 13.33),
      fontBold: !!rPr.b,
      backColor: '',
      backColorTransparency: 0,
      borderColor: '',
      borderColorTransparency: 0,
    };
    if (pie) result.showPercentage = !!out.showPercent;
    return result;
  }
  const chartType = Number(state.props.chartType);
  for (const { ser } of sers) {
    ser.dLbls = buildDataLabelEntry({
      existing: ser.dLbls,
      chartType,
      idx: Number(ser.idx ?? 0),
      position: value.position,
      value,
    });
  }
  state._changed();
  return receiver;
}
