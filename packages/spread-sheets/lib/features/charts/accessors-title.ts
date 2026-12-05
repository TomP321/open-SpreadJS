import type { JsonRecord } from './types.ts';
import { GETTER_DEFAULTS, TEXT_COLOR } from './defaults.ts';
import { colorObjectToGetter, tokenToColorObject } from './tokens.ts';
import { clone, firstText, rPrOf, richText } from './accessors-text.ts';

export function autoTitleText(
  space: JsonRecord,
  resolve?: (ref: string) => string,
): string {
  // Box-whisker (trial quirk): its getter reports the first series name as the
  // (still default-looking) chart title.
  const region: JsonRecord | undefined = space.chart?.plotArea?.plotAreaRegion;
  if (region && resolve && Number(region.series?.[0]?.layoutId) === 16) {
    const f = region.series[0]?.tx?.txData?.f?.formula;
    if (f) return resolve(String(f)) || 'Chart Title';
  }
  const groups = space.chart.plotArea.chartGroups ?? [];
  const isPie = groups.some((g: JsonRecord) => g.chartType === 10);
  // TASK 53 measured on the trial (`.probe/t53/probe-chart-bars.json`): a chart whose data collapses
  // to a SINGLE series reports (and paints) that series' name as its title - e.g. `A1:B4`
  // columnClustered titles itself "Q1", `A1:D2` titles itself "Apples" - while multi-series charts
  // keep "Chart Title". The pie family uses the first series name for any series count (already
  // measured), box-whisker above.
  const seriesCount = groups.reduce(
    (total: number, g: JsonRecord) => total + (g.ser?.length ?? 0),
    0,
  );
  if ((isPie || seriesCount === 1) && resolve) {
    // Only a series NAME counts: a headless single series (no `tx`, measured in the TASK 54
    // `single-row`/`single-col` cases — a one-line numeric selection `A1:D1`/`A1:A4`) keeps the
    // default `Chart Title`; the single-series titles the trial reports all carry a `tx`.
    const name = groups[0]?.ser?.[0]?.tx?.strRef?.f;
    if (name) return resolve(String(name)) || 'Chart Title';
  }
  return 'Chart Title';
}

/** `chart.title()` getter. */
export function getTitle(
  space: JsonRecord,
  loaded: boolean,
  resolve?: (ref: string) => string,
): JsonRecord {
  const out = clone(GETTER_DEFAULTS.title);
  const title = space.chart.title;
  const container = title?.tx?.rich ?? title?.txPr;
  const text = firstText(container);
  const regionSpace = !!space.chart?.plotArea?.plotAreaRegion && !title?.tx;
  out.text = text && !regionSpace ? text : autoTitleText(space, resolve);
  const rPr = rPrOf(container);
  out.fontSize = Number(rPr?.sz ?? 18.67);
  if (rPr?.solidFill) {
    const getter = colorObjectToGetter(rPr.solidFill);
    out.color = loaded || getter === 'rgb(89,89,89)' ? getter : 'rgb(89,89,89)';
  }
  if (title?.tx) out.bold = !!rPr?.b;
  if (title?.spPr?.solidFill)
    out.backColor = colorObjectToGetter(title.spPr.solidFill);
  return out;
}

/** `chart.title({...})` setter: writes `tx.rich` (trial behaviour). */
export function setTitle(space: JsonRecord, options: JsonRecord): void {
  const title = (space.chart.title ??= {});
  const oldRPr = rPrOf(title.tx?.rich ?? title.txPr);
  const sz =
    options.fontSize !== undefined
      ? Number(options.fontSize)
      : Number(oldRPr?.sz ?? 18.67);
  const colorObj =
    options.color !== undefined
      ? (tokenToColorObject(options.color) ?? colorOfCss(options.color))
      : (oldRPr?.solidFill ?? { schemeClr: { ...TEXT_COLOR } });
  const text =
    options.text !== undefined
      ? String(options.text)
      : firstText(title.tx?.rich ?? title.txPr);
  title.tx = { rich: richText(space, text, sz, colorObj) };
  delete title.txPr;
  const rPr = title.tx.rich.p[0].elements[0].rPr;
  void rPr;
  if (options.fontFamily !== undefined)
    rPr.latin = { typeface: String(options.fontFamily) };
  if (options.backColor !== undefined) {
    title.spPr = title.spPr ?? {};
    const back =
      tokenToColorObject(options.backColor) ?? colorOfCss(options.backColor);
    if (options.backColor === 'transparent' || !back) title.spPr.noFill = true;
    else {
      delete title.spPr.noFill;
      title.spPr.solidFill = back;
    }
  }
}

function colorOfCss(css: unknown): JsonRecord | null {
  return tokenToColorObject(String(css ?? ''));
}
