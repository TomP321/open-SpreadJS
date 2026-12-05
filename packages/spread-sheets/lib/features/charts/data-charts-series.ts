import type { Worksheet } from '../../worksheet.ts';
import type { JsonRecord, RectLike } from './types.ts';
import type { DataBuildInput } from './data-charts-input.ts';
import { DATA_LAYOUT_ID } from './data-charts-layout.ts';
import { dataRefsFor } from './data-charts-refs.ts';
import { dataChartPalette } from './data-charts-palette.ts';
import { parseRanges } from './refs.ts';
import { ACCENT_SOLID } from './defaults.ts';

const WHITE_LN = {
  solidFill: { srgbClr: { val: [255, 255, 255] } },
  w: 2,
  prstDash: 0,
};

export function dataSeries(
  input: DataBuildInput,
  rect: RectLike,
  sheetName: string,
  sheet?: Worksheet,
): JsonRecord[] {
  const layoutId = DATA_LAYOUT_ID[Number(input.chartType)];
  const refs = dataRefsFor(rect, sheetName, sheet);
  return refs.map((ref, i) => {
    const ser: JsonRecord = { dataId: { val: i }, layoutId, hidden: false };
    if (ref.name) ser.tx = { txData: { f: { formula: ref.name } } };
    const formulaObj: JsonRecord = {};
    if (ref.category) formulaObj.strDim = ref.category;
    formulaObj.numDim = ref.value;
    formulaObj.strDimDir = ref.category ? Number(ref.dir) : 0;
    formulaObj.numDimDir = Number(ref.dir);
    ser.formulaObj = formulaObj;
    if (layoutId === 18 || layoutId === 19)
      ser.spPr = { solidFill: ACCENT_SOLID(i + 1) };
    if (layoutId === 20 || layoutId === 21) {
      const palette = dataChartPalette(input.colorSchemeList);
      const catRect = parseRanges(ref.category)[0];
      const points = catRect
        ? Math.max(1, catRect.rowCount * catRect.colCount)
        : refs.length;
      ser.dataPt = Array.from({ length: points }, (_, k) => ({
        idx: k,
        spPr: {
          solidFill: {
            srgbClr: {
              val: [...(palette[k % palette.length] ?? [68, 114, 196])],
            },
          },
          ln: { ...WHITE_LN },
        },
      }));
      ser.spPr = {
        ln: { solidFill: { srgbClr: { val: [255, 255, 255] } }, w: 2 },
      };
      const white = {
        latin: { typeface: '+mn-lt' },
        b: false,
        solidFill: { srgbClr: { val: [255, 255, 255] } },
      };
      // Trial quirk: only the FIRST series' label template carries `spPr`.
      const dataLabels: JsonRecord = {
        txPr: {
          p: [
            {
              elements: [{ elementType: 0, t: '', rPr: { ...white } }],
              pPr: { defRPr: { ...white } },
              endParaRPr: {},
            },
          ],
        },
        dLblPos: 2,
        showLeaderLines: false,
        showBubbleSize: false,
        showLegendKey: false,
        showPercent: false,
        visibility: { seriesName: false, categoryName: true, value: false },
        separator: ', ',
      };
      if (i === 0)
        ser.dataLabels = {
          spPr: { noFill: true, ln: { noFill: true } },
          ...dataLabels,
        };
      else ser.dataLabels = dataLabels;
    }
    if (layoutId === 22) ser.layoutPr = { visibility: { connectorLines: '1' } };
    return ser;
  });
}
