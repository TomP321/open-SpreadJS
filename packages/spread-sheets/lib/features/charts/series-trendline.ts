import type { JsonRecord } from './types.ts';
import { colorObjectToGetter, userColorToObject } from './tokens.ts';
import { resolveRefText } from './data.ts';
import { autoTrendlineName } from './trendlines.ts';
import type { ChartLike } from './series-model.ts';

/** Resolved series display name (the trial's auto trendline names use it: "Linear(Q1)"). */
export function chartSeriesName(chart: ChartLike, ser: JsonRecord): string {
  const f = ser.tx?.strRef?.f;
  if (!f || !chart._sheet) return '';
  try {
    return String(resolveRefText(chart._sheet, f) ?? '');
  } catch {
    return '';
  }
}

/** chartSpace `c:trendline` entry -> public TrendlineItem (idempotent). */
export function trendlineToPublic(tl: JsonRecord, seriesName = ''): JsonRecord {
  if (tl.trendlineType === undefined && tl.type !== undefined) return { ...tl };
  const ln: JsonRecord = tl.spPr?.ln ?? {};
  const out: JsonRecord = {
    type: Number(tl.trendlineType ?? 1),
    order: Number(tl.order ?? 2),
    period: Number(tl.period ?? 2),
  };
  if (tl.intercept !== undefined) out.intercept = Number(tl.intercept);
  if (tl.forward !== undefined) out.forward = Number(tl.forward);
  if (tl.backward !== undefined) out.backward = Number(tl.backward);
  out.displayEquation = tl.dispEq === true;
  out.displayRSquared = tl.dispRSqr === true;
  // The trial derives the display name when the entry has none (probe: "Linear(Q1)").
  out.name =
    tl.name !== undefined
      ? String(tl.name)
      : autoTrendlineName(Number(tl.trendlineType ?? 1), tl.period, seriesName);
  out.style = {
    color: ln.solidFill ? colorObjectToGetter(ln.solidFill) : 'accent 1 0',
    transparency: 0,
    width: Number(ln.w ?? 2),
    dashStyle: Number(ln.prstDash ?? 8),
  };
  out.fontFamily = 'Calibri';
  out.fontSize = 13.33;
  out.fontColor = 'rgb(89,89,89)';
  return out;
}

/** public TrendlineItem -> chartSpace `c:trendline` entry. */
export function trendlineToOoxml(tl: JsonRecord): JsonRecord {
  const o: JsonRecord = { trendlineType: Number(tl.type ?? 1) };
  if (tl.order !== undefined) o.order = Number(tl.order);
  if (tl.period !== undefined) o.period = Number(tl.period);
  if (tl.intercept !== undefined) o.intercept = Number(tl.intercept);
  if (tl.forward !== undefined) o.forward = Number(tl.forward);
  if (tl.backward !== undefined) o.backward = Number(tl.backward);
  o.dispEq = tl.displayEquation === true;
  o.dispRSqr = tl.displayRSquared === true;
  if (tl.name !== undefined) o.name = String(tl.name);
  const style: JsonRecord = tl.style ?? {};
  const ln: JsonRecord = {
    w: Number(style.width ?? 2),
    prstDash: Number(style.dashStyle ?? 8),
  };
  // TASK 94 bug 2: the trial parses any user colour token the chart API accepts — `style.color: 'red'`
  // serialises as `srgbClr [255,0,0]` and reads back as `rgb(255,0,0)`. Scheme tokens still go through
  // userColorToObject's token branch (schemeClr), so `accent N t` JSON stays identical.
  const fill = userColorToObject(style.color);
  if (fill) ln.solidFill = fill;
  o.spPr = { ln };
  return o;
}
