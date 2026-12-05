import type { JsonRecord } from './types.ts';
import { userColorToObject } from './tokens.ts';
import {
  typeDefaultLabelPosition,
  normalizeLabelPosition,
} from './dlabel-position.ts';

const LEADER_LINES = {
  spPr: {
    ln: {
      solidFill: { schemeClr: { val: 1, lumMod: [35000], lumOff: [65000] } },
      w: 1,
    },
  },
};
const EXT_LST = {
  ext: [
    { uri: '{CE6537A1-D6FC-4f65-9D91-7224C49458BB}', showLeaderLines: true },
  ],
};
const SP_PR = { noFill: true, ln: { noFill: true } };

function labelTxPr(): JsonRecord {
  const rPr: JsonRecord = {
    latin: { typeface: 'Calibri' },
    sz: 13.33,
    b: false,
    solidFill: { srgbClr: { val: [89, 89, 89] } },
  };
  return {
    p: [
      {
        elements: [{ elementType: 0, t: '', rPr }],
        pPr: { defRPr: { ...rPr } },
        endParaRPr: {},
      },
    ],
  };
}

export interface DataLabelWrite {
  /** Existing per-series entry (undefined when the series has none yet). */
  existing?: JsonRecord | null;
  chartType: number;
  /** Series `idx` — the first pie series gets the leader-line extras. */
  idx: number;
  position?: number;
  value: JsonRecord;
  /** `false` flags overwrite (series `set()`); chart-level keeps old values. */
  overwrite?: boolean;
}

/** Builds the new `ser.dLbls` node for one series. */
function labelFontSize(value: JsonRecord, oldRPr: JsonRecord): JsonRecord {
  if (value.fontSize !== undefined) return { sz: Number(value.fontSize) };
  return oldRPr.sz !== undefined ? { sz: oldRPr.sz } : {};
}

export function buildDataLabelEntry(w: DataLabelWrite): JsonRecord {
  const pie = w.chartType === 10 || w.chartType === 3;
  const existing = w.existing ?? null;
  const create = existing === null;
  const flag = (optKey: string, jsonKey: string): boolean => {
    if (w.value[optKey] === true) return true;
    if (w.overwrite) return !!w.value[optKey];
    return existing ? !!existing[jsonKey] : false;
  };
  const entry: JsonRecord = {};
  // numFmt / txPr expansion on re-write happens for pie-family only, and only
  // when the options object carries a `format` (the trial's getter proxy does).
  const expand = !create && pie && w.value.format !== undefined;
  const numFmt = existing?.numFmt ? { ...existing.numFmt } : null;
  if (w.value.format && w.value.format !== 'General')
    entry.numFmt = { formatCode: String(w.value.format), sourceLinked: false };
  else if (numFmt) entry.numFmt = numFmt;
  else if (expand) entry.numFmt = { formatCode: 'General' };
  if (entry.numFmt && w.value.numberFormatLinked === false)
    entry.numFmt.sourceLinked = false;
  if (!create || !pie || w.idx === 0)
    entry.spPr = existing?.spPr ? { ...existing.spPr } : { ...SP_PR };
  // Font/colour options write a `txPr` run-properties template (trial: the
  // latin typeface stays `+mn-lt`, the colour becomes srgbClr); a plain
  // rewrite preserves the existing template.
  const styled =
    w.value.fontSize !== undefined ||
    w.value.fontBold !== undefined ||
    w.value.color !== undefined ||
    w.value.fontFamily !== undefined;
  if (styled) {
    const old: JsonRecord | undefined = existing?.txPr;
    const oldRPr: JsonRecord = old?.p?.[0]?.elements?.[0]?.rPr ?? {};
    const rPr: JsonRecord = {
      latin: {
        typeface: String(
          w.value.fontFamily ?? oldRPr.latin?.typeface ?? '+mn-lt',
        ),
      },
      ...labelFontSize(w.value, oldRPr),
      b: w.value.fontBold !== undefined ? !!w.value.fontBold : !!oldRPr.b,
    };
    let fill: unknown;
    if (w.value.color !== undefined) fill = userColorToObject(w.value.color);
    else if (oldRPr.solidFill) fill = oldRPr.solidFill;
    else fill = { schemeClr: { val: 1, lumMod: [65000], lumOff: [35000] } };
    if (fill) rPr.solidFill = fill;
    entry.txPr = {
      p: [
        {
          elements: [{ elementType: 0, t: '', rPr }],
          pPr: { defRPr: { ...rPr } },
          endParaRPr: {},
        },
      ],
    };
  } else if (expand) entry.txPr = existing?.txPr ?? labelTxPr();
  else if (existing?.txPr) entry.txPr = existing.txPr;
  const posIn =
    w.position !== undefined
      ? Number(w.position)
      : Number(existing?.dLblPos ?? typeDefaultLabelPosition(w.chartType));
  const pos = normalizeLabelPosition(w.chartType, posIn);
  if (pos !== undefined) entry.dLblPos = pos;
  entry.showLeaderLines = pie;
  entry.showBubbleSize = false;
  entry.showLegendKey = false;
  entry.showPercent = flag('showPercentage', 'showPercent');
  entry.showCatName = flag('showCategoryName', 'showCatName');
  entry.showSerName = flag('showSeriesName', 'showSerName');
  entry.showVal = flag('showValue', 'showVal');
  entry.separator = w.value.separator ?? existing?.separator ?? ', ';
  if (pie) {
    entry.extLst = { ext: [{ ...EXT_LST.ext[0] }] };
    if (w.idx === 0)
      entry.leaderLines = existing?.leaderLines
        ? { ...existing.leaderLines }
        : JSON.parse(JSON.stringify(LEADER_LINES));
  }
  if (!pie) delete entry.extLst;
  return entry;
}
