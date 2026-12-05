import type { JsonRecord } from './types.ts';
import { GETTER_DEFAULTS } from './defaults.ts';
import { colorObjectToGetter } from './tokens.ts';
import { clone, firstText, rPrOf } from './accessors-text.ts';

function axisTitleFill(axis: JsonRecord): unknown {
  if (rPrOf(axis.title.tx?.rich ?? axis.title.txPr)?.solidFill?.srgbClr)
    return rPrOf(axis.title.tx?.rich ?? axis.title.txPr)!.solidFill;
  return undefined;
}

export function getAxes(space: JsonRecord, loaded = false): JsonRecord {
  // DataCharts types (53..59) report a fixed default category+value pair no
  // matter what the (minimal) `plotAreaRegion.axes` carry (trial-measured).
  if (space.chart?.plotArea?.plotAreaRegion) {
    const base = (): JsonRecord => ({
      visible: true,
      tickLabelPosition: 2,
      format: 'General',
      numberFormatLinked: true,
      majorTickPosition: 2,
      minorTickPosition: 2,
      majorGridLine: { visible: false },
      minorGridLine: { visible: false },
      title: { text: '' },
      style: {
        color: 'rgb(89,89,89)',
        fontFamily: 'Calibri',
        fontSize: 12,
        transparency: 0,
      },
      lineStyle: { color: 'text 1 85', width: 1, transparency: 0 },
      scaling: { orientation: 0 },
      crossPoint: 'auto',
    });
    const category = base();
    category.categoryType = 0;
    const value = base();
    value.majorGridLine = {
      width: 1,
      transparency: 0,
      color: 'rgb(217,217,217)',
      dashStyle: 0,
      visible: true,
    };
    return { primaryCategory: category, primaryValue: value };
  }
  const out: JsonRecord = {};
  for (const axis of space.chart.plotArea.axes ?? []) {
    const role = Number(axis.AxisGroup) === 1 ? 'secondary' : 'primary';
    // Scatter charts have two value axes; the x-axis is reported as category.
    const kind =
      Number(axis.axisType) === 0 || Number(axis.AxisType) === 0
        ? 'Category'
        : 'Value';
    const value: JsonRecord = {
      visible: !axis.delete,
      tickLabelPosition: Number(axis.tickLblPos ?? 2),
      format: axis.numFmt?.formatCode ?? 'General',
      numberFormatLinked: axis.numFmt?.sourceLinked !== false,
      majorTickPosition: Number(axis.majorTickMark ?? 2),
      minorTickPosition: Number(axis.minorTickMark ?? 2),
      majorGridLine: axis.majorGridlines
        ? {
            width: Number(axis.majorGridlines.spPr?.ln?.w ?? 1),
            transparency: 0,
            color:
              colorObjectToGetter(axis.majorGridlines.spPr?.ln?.solidFill) ||
              'rgb(217,217,217)',
            dashStyle: Number(axis.majorGridlines.spPr?.ln?.prstDash ?? 0),
            visible: true,
          }
        : { visible: false },
      minorGridLine: axis.minorGridlines
        ? {
            width: Number(axis.minorGridlines.spPr?.ln?.w ?? 1),
            transparency: 0,
            color:
              colorObjectToGetter(axis.minorGridlines.spPr?.ln?.solidFill) ||
              'rgb(242,242,242)',
            dashStyle: Number(axis.minorGridlines.spPr?.ln?.prstDash ?? 0),
            visible: true,
          }
        : { visible: false },
      title: axis.title
        ? {
            text: firstText(axis.title.tx?.rich ?? axis.title.txPr),
            color: colorObjectToGetter(axisTitleFill(axis)) || 'rgb(89,89,89)',
            fontFamily: 'Calibri',
            fontSize: Number(
              rPrOf(axis.title.tx?.rich ?? axis.title.txPr)?.sz ?? 13.33,
            ),
            transparency: 0,
          }
        : { text: '' },
      style: loaded
        ? {
            color: 'text 1 35',
            fontFamily: 'Calibri',
            fontSize: 12,
            transparency: 0,
          }
        : clone(GETTER_DEFAULTS.axisStyle),
      lineStyle: clone(GETTER_DEFAULTS.axisLine),
    };
    if (kind === 'Category') value.categoryType = Number(axis.AxisType ?? 0);
    if (axis.txPr) {
      value.style.fontSize = Number(rPrOf(axis.txPr)?.sz ?? 12);
      const styleFill = rPrOf(axis.txPr)?.solidFill;
      if (styleFill?.srgbClr)
        value.style.color = colorObjectToGetter(styleFill) || value.style.color;
    }
    if (axis.spPr?.ln?.solidFill)
      value.lineStyle.color =
        colorObjectToGetter(axis.spPr.ln.solidFill) || value.lineStyle.color;
    // An invisible axis line (`ln {noFill:true}`, e.g. the radar value axis)
    // reads back as an empty colour (trial).
    else if (axis.spPr?.ln?.noFill) value.lineStyle.color = '';
    value.scaling = {
      orientation: Number(axis.scaling?.orientation ?? 1) === 1 ? 0 : 1,
    };
    if (axis.scaling?.logBase !== undefined)
      value.scaling.logBase = axis.scaling.logBase;
    if (kind === 'Category') {
      if (Number(axis.crosses ?? 1) === 1) value.crossPoint = 'auto';
      else value.crossPoint = Number(axis.crosses) === 2 ? 'min' : 'max';
      // The trial reports a category axis' crossPoint from the paired value axis.
      const pair = (space.chart.plotArea.axes ?? []).find(
        (a: JsonRecord) => a.axId === axis.crossAx,
      );
      if (Number(pair?.crosses) === 2) value.crossPoint = 'max';
    } else {
      value.crossPoint = Number(axis.crosses) === 3 ? 'max' : 'auto';
    }
    if (axis.scaling?.min !== undefined) value.min = axis.scaling.min;
    if (axis.scaling?.max !== undefined) value.max = axis.scaling.max;
    if (axis.majorUnit !== undefined) value.majorUnit = axis.majorUnit;
    if (axis.minorUnit !== undefined) value.minorUnit = axis.minorUnit;
    if (axis.displayUnits !== undefined) value.displayUnit = axis.displayUnits;
    if (axis.tickLblSkip !== undefined)
      value.tickLabelSpacing = axis.tickLblSkip;
    if (axis.spPr?.ln?.w !== undefined)
      value.lineStyle.width = Number(axis.spPr.ln.w);
    out[`${role}${kind}`] = value;
  }
  return out;
}
