import type { JsonRecord } from './types.ts';
import { LINE_COLOR, txPr } from './defaults-text.ts';

let nextAxId = 11000011;
/** Deterministic per-chart axis ids (the harness normalises the numeric values). */
export function makeAxisIds(): [number, number, number, number] {
  const a = nextAxId;
  nextAxId += 7;
  return [a, a + 1, a + 2, a + 3];
}

export function categoryAxis(
  axId: number,
  crossAx: number,
  axPos = 0,
): JsonRecord {
  return {
    axisType: 0,
    axId,
    delete: false,
    majorTickMark: 2,
    minorTickMark: 2,
    tickLblPos: 2,
    title: null,
    axPos,
    scaling: { orientation: 1 },
    spPr: { ln: { solidFill: { schemeClr: { ...LINE_COLOR } } } },
    numFmt: { formatCode: 'General' },
    txPr: txPr(12, true),
    auto: true,
    lblOffset: 0,
    tickMarkSkip: 1,
    noMultiLvlLbl: true,
    AxisGroup: 0,
    AxisType: 0,
    crosses: 1,
    crossAx,
  };
}

export function valueAxis(axId: number, crossAx: number): JsonRecord {
  return {
    axisType: 3,
    axId,
    delete: false,
    majorTickMark: 2,
    minorTickMark: 2,
    tickLblPos: 2,
    title: null,
    axPos: 1,
    scaling: { orientation: 1 },
    spPr: { ln: { solidFill: { schemeClr: { ...LINE_COLOR } } } },
    numFmt: { formatCode: 'General' },
    txPr: txPr(12, true),
    majorGridlines: {
      spPr: {
        ln: { solidFill: { srgbClr: { val: [217, 217, 217] } }, w: 1 },
        effectLst: {},
      },
    },
    AxisGroup: 0,
    AxisType: 1,
    crosses: 1,
    crossBetween: 0,
    crossAx,
  };
}

export function scatterValueAxis(
  axId: number,
  crossAx: number,
  axPos: number,
): JsonRecord {
  const axis = valueAxis(axId, crossAx);
  axis.axPos = axPos;
  axis.AxisType = 0;
  delete axis.crossBetween;
  return axis;
}
