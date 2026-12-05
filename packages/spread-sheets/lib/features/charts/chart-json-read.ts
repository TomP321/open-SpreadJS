import type { Worksheet } from '../../worksheet.ts';
import type { JsonRecord } from './types.ts';
import { GroupType } from './types.ts';
import { parseRanges } from './refs.ts';
import { refreshPlotAreaSpPr } from './dlabels.ts';
import { groupPublicType } from './series.ts';
import { LAYOUT_PUBLIC_TYPE } from './data-charts.ts';
import { unionRange, colLetters } from './chart-range.ts';
import type { Chart } from './chart.ts';
import { chartState } from './chart-state.ts';
import { ChartType } from './chart-type-enum.ts';

export function restoreChart(
  receiver: Chart,
  sheet: Worksheet,
  json: JsonRecord,
  frame: JsonRecord,
): Chart {
  const chart = chartState(receiver);
  chart._space = frame.graphic?.graphicData?.chart?.chartSpace ?? chart._space;
  // Loading a serialised chart re-lays-it-out in the trial (plotArea `ln`).
  chart._lnReady = true;
  refreshPlotAreaSpPr(chart._space);
  chart._useAnimation = !!frame.graphic?.graphicData?.chart?.useAnimation;
  chart._shapeId = Number(frame.nvGraphicFramePr?.cNvPr?.id ?? 2);
  chart._loaded = true;
  for (const key of [
    'isLocked',
    'canPrint',
    'dynamicMove',
    'dynamicSize',
    'allowResize',
    'allowMove',
  ])
    if (json[key] !== undefined) chart.props[key] = !!json[key];
  chart.props.alt = String(json.alt ?? '');
  const region: JsonRecord | undefined =
    chart._space.chart?.plotArea?.plotAreaRegion ?? undefined;
  const primary = (chart._space.chart?.plotArea?.chartGroups ?? [])[0];
  const allGroups: JsonRecord[] =
    chart._space.chart?.plotArea?.chartGroups ?? [];
  const sers: JsonRecord[] = region
    ? (region.series ?? []).map((ser: JsonRecord) => ({
        cat: { strRef: { f: ser.formulaObj?.strDim } },
        val: { numRef: { f: ser.formulaObj?.numDim } },
        tx: { strRef: { f: ser.tx?.txData?.f?.formula } },
      }))
    : allGroups.flatMap((g): JsonRecord[] => g.ser ?? []);
  const rects = sers.flatMap((ser) => {
    const cat = (ser.cat?.strRef ?? ser.cat?.numRef ?? ser.xVal?.numRef ?? {})
      .f;
    const val = (ser.val?.numRef ?? ser.xVal?.numRef ?? ser.yVal?.numRef ?? {})
      .f;
    const tx = ser.tx?.strRef?.f;
    return parseRanges([cat, val, tx].filter(Boolean).join(','));
  });
  const bounding = unionRange(
    rects.map(
      (r) =>
        `${colLetters(r.col)}${r.row + 1}:${colLetters(r.col + r.colCount - 1)}${r.row + r.rowCount}`,
    ),
  );
  const firstCat = (sers[0]?.cat?.strRef ?? sers[0]?.cat?.numRef ?? {}).f;
  const catRect = parseRanges(firstCat)[0];
  chart.props.dataOrientation =
    catRect && catRect.rowCount > 1 && catRect.colCount === 1 ? 1 : 0;
  chart.props.dataRange = bounding
    ? `${sheet.name()}!$${colLetters(bounding.col)}$${bounding.row + 1}:$${colLetters(bounding.col + bounding.colCount - 1)}$${bounding.row + bounding.rowCount}`
    : '';
  const stockGroup = allGroups.find(
    (g) =>
      Number(g.chartType) === GroupType.stock && g.hiLowLines !== undefined,
  );
  if (region) {
    chart.props.chartType =
      LAYOUT_PUBLIC_TYPE[Number(region.series?.[0]?.layoutId)] ??
      ChartType.columnClustered;
  } else if (stockGroup) {
    // Trial restores the exact stock ChartType from the group structure:
    // volume bar group present -> VHLC/VOHLC, otherwise HLC/OHLC.
    const seriesCount = (stockGroup.ser ?? []).length;
    if (allGroups.length > 1)
      chart.props.chartType = seriesCount >= 4 ? 52 : 51;
    else chart.props.chartType = seriesCount >= 4 ? 50 : 49;
  } else {
    chart.props.chartType = primary
      ? groupPublicType(primary)
      : ChartType.columnClustered;
  }
  // TASK 115: the XLSX reader emits a minimal chartSpace marked `__rebuild` (group + series
  // references only — OOXML carries no trial-layout JSON). Regenerate the full trial-style
  // chart space from the recovered type and range, exactly like `charts.add()` builds it.
  if (chart._space && chart._space.__rebuild === true) {
    chart.props.explicitOrientation = true;
    chart._rebuildSpace();
  }
  const start = json.shapeData?.startPoint;
  const end = json.shapeData?.endPoint;
  if (start && end)
    chart._setAnchors({
      row: Number(start.row),
      col: Number(start.col),
      dx: Number(start.colOffset ?? 0),
      dy: Number(start.rowOffset ?? 0),
      endRow: Number(end.row),
      endCol: Number(end.col),
      endDx: Number(end.colOffset ?? 0),
      endDy: Number(end.rowOffset ?? 0),
    });
  return receiver;
}
