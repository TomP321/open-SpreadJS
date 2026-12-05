import type { JsonRecord } from './types.ts';
import { LINE_COLOR } from './defaults.ts';

/**
 * The DataCharts txPr variant: the title run carries the literal default
 * text and `endParaRPr` repeats the full run properties (trial-observed;
 * standard chart groups keep `t:''` and an empty `endParaRPr`).
 */
function dataTxPr(
  sz: number | undefined,
  text: string,
  withBody = false,
  color?: JsonRecord,
): JsonRecord {
  const rPr: JsonRecord = {
    latin: { typeface: '+mn-lt' },
    ...(sz === undefined ? {} : { sz }),
    b: false,
    solidFill: color ?? {
      schemeClr: { val: 1, lumMod: [65000], lumOff: [35000] },
    },
  };
  const out: JsonRecord = {
    p: [
      {
        elements: [{ elementType: 0, t: text, rPr: { ...rPr } }],
        pPr: { defRPr: { ...rPr } },
        endParaRPr: { ...rPr },
      },
    ],
  };
  if (withBody) {
    out.bodyPr = {};
    out.lstStyle = {};
  }
  return out;
}

export function dataCatAxis(gapWidth: number): JsonRecord {
  return {
    catScaling: { gapWidth },
    majorTickMarks: 2,
    minorTickMarks: 2,
    numFmt: { formatCode: 'General' },
    txPr: dataTxPr(12, ''),
    spPr: { ln: { solidFill: { schemeClr: { ...LINE_COLOR } } } },
  };
}

export function dataValAxis(): JsonRecord {
  return {
    valScaling: {},
    units: { unit: 'percentage' },
    majorGridlines: {
      spPr: {
        ln: { solidFill: { srgbClr: { val: [217, 217, 217] } }, w: 1 },
        effectLst: {},
      },
    },
    majorTickMarks: 2,
    minorTickMarks: 2,
    numFmt: { formatCode: 'General' },
    txPr: dataTxPr(12, ''),
    spPr: { ln: { solidFill: { schemeClr: { ...LINE_COLOR } } } },
  };
}

export function dataLegend(legendPos: number): JsonRecord {
  return {
    legendPos,
    spPr: { noFill: true, ln: { noFill: true } },
    txPr: dataTxPr(12, ''),
  };
}

export function dataTitle(): JsonRecord {
  return {
    txPr: dataTxPr(18.67, 'Chart Title', true),
    overlay: false,
    spPr: { noFill: true, ln: { noFill: true }, effectLst: {} },
  };
}
