import type { JsonRecord } from './types.ts';

export const TEXT_COLOR = { val: 1, lumMod: [65000], lumOff: [35000] }; // text 1 35
export const LINE_COLOR = { val: 1, lumMod: [15000], lumOff: [85000] }; // text 1 85
export const ACCENT_SOLID = (n: number): JsonRecord => ({
  schemeClr: { val: 3 + n },
});

export function defRPr(sz?: number, extra: JsonRecord = {}): JsonRecord {
  const rPr: JsonRecord = {
    latin: { typeface: '+mn-lt' },
    ...(sz === undefined ? {} : { sz }),
    b: false,
    solidFill: { schemeClr: { ...TEXT_COLOR } },
    ...extra,
  };
  return rPr;
}

/** The default one-paragraph txPr with an empty run (sz undefined = inherit). */
export function txPr(
  sz?: number,
  withEndParaRPr = true,
  overrides: JsonRecord = {},
): JsonRecord {
  const rPr = defRPr(sz, overrides.rPr ?? {});
  const p: JsonRecord = {
    elements: [{ elementType: 0, t: '', rPr }],
    pPr: { defRPr: { ...rPr } },
  };
  if (withEndParaRPr) p.endParaRPr = {};
  return { p: [p] };
}

export function solidFill(color: JsonRecord): JsonRecord {
  return { solidFill: color };
}

export function defaultTitle(): JsonRecord {
  const tx = txPr(18.67);
  tx.bodyPr = {};
  tx.lstStyle = {};
  return {
    txPr: tx,
    overlay: false,
    spPr: { noFill: true, ln: { noFill: true }, effectLst: {} },
  };
}

export function defaultLegend(legendPos = 4): JsonRecord {
  return {
    legendPos,
    spPr: { noFill: true, ln: { noFill: true } },
    txPr: txPr(12, true),
  };
}

export function chartSpaceDefaults(): JsonRecord {
  return {
    typeName: 'chartSpace',
    roundedCorners: false,
    spPr: {
      solidFill: { schemeClr: { val: 0 } },
      ln: { solidFill: { schemeClr: { ...LINE_COLOR } }, w: 1 },
    },
    txPr: txPr(undefined, true),
  };
}
