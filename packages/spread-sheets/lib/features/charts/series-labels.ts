import type { JsonRecord } from './types.ts';
import { GroupType } from './types.ts';
import { typeDefaultLabelPosition } from './dlabels.ts';
import { colorObjectToGetter } from './tokens.ts';
import type { ChartLike } from './series-model.ts';
import { groupPublicType } from './series-type.ts';

export function dataLabelsFor(
  chart: ChartLike,
  group: JsonRecord,
  ser: JsonRecord,
): JsonRecord {
  const isPie =
    group.chartType === GroupType.pie || group.chartType === GroupType.doughnut;
  if (!ser.dLbls) {
    const minimal: JsonRecord = {
      showValue: false,
      showSeriesName: false,
      showCategoryName: false,
      showDataLabelsRange: false,
    };
    if (isPie) minimal.showPercentage = false;
    return minimal;
  }
  const d = ser.dLbls;
  const rPr: JsonRecord = d.txPr?.p?.[0]?.elements?.[0]?.rPr ?? {};
  const out: JsonRecord = {
    showValue: !!d.showVal,
    showSeriesName: !!d.showSerName,
    showCategoryName: !!d.showCatName,
    position: Number(
      d.dLblPos ?? typeDefaultLabelPosition(groupPublicType(group)),
    ),
    format: d.numFmt?.formatCode ?? 'General',
    numberFormatLinked: d.numFmt?.sourceLinked !== false,
    dataLabelsRange: '',
    separator: d.separator ?? ', ',
    color: rPr.solidFill?.srgbClr
      ? colorObjectToGetter(rPr.solidFill) || 'rgb(89,89,89)'
      : 'rgb(89,89,89)',
    transparency: 0,
    fontFamily: 'Calibri',
    fontSize: Number(rPr.sz ?? 13.33),
    fontBold: !!rPr.b,
    backColor: '',
    backColorTransparency: 0,
    borderColor: '',
    borderColorTransparency: 0,
    showDataLabelsRange: false,
  };
  if (isPie) out.showPercentage = !!d.showPercent;
  return out;
}
