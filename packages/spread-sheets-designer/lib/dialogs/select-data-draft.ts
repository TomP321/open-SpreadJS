import type { DesignerApi as Designer } from '../designer-api.ts';
import type { SelectDataDraft } from './select-data-types.ts';
import { chartsOf } from '../core-internals.ts';
import { readRangeTexts, refBounds, A1 } from './select-data-references.ts';

/** The draft the dialog starts from, read through the public chart API. */
export function selectDataDraft(designer: Designer, chartName: string): SelectDataDraft {
  const sheet = designer.getWorkbook().getActiveSheet();
  const chart = chartsOf(sheet).get(chartName);
  const raw = String((chart as { dataRange?: () => string } | undefined)?.dataRange?.() ?? '');
  const list = ((chart as { series: () => { get: (index?: number) => unknown } }).series().get() ?? []) as Array<{ name?: string; values?: string; xValues?: string; yValues?: string }>;
  const items = Array.isArray(list) ? list : [list];
  const series = items.map((item) => ({ name: String(item.name ?? ''), values: String(item.values ?? item.yValues ?? '') }));
  const categoryRange = String(items[0]?.xValues ?? (raw ? headOfRange(raw) : ''));
  return {
    chartName,
    range: raw ? (raw.startsWith('=') ? raw : `=${raw}`) : '',
    rowsAsSeries: series.length > 0 && isRowSeries(items[0], raw),
    series,
    categoryRange,
    categories: readRangeTexts(designer, categoryRange),
    selected: 0,
  };
}

/** `Data!$A$1:$F$5` minus the category corner → the series run direction. */
function headOfRange(range: string): string {
  const bounds = refBounds(range);
  if (!bounds) return '';
  const prefix = bounds.sheet ? `${bounds.sheet}!` : '';
  return bounds.rowCount >= bounds.colCount ? `${prefix}${A1(bounds.row, bounds.col)}:${A1(bounds.row, bounds.col + bounds.colCount - 1)}` : `${prefix}${A1(bounds.row, bounds.col)}:${A1(bounds.row + bounds.rowCount - 1, bounds.col)}`;
}

function isRowSeries(item: { xValues?: string; yValues?: string; values?: string } | undefined, range: string): boolean {
  const values = refBounds(item?.yValues ?? item?.values ?? '');
  if (!values) return true;
  const rowSeries = values.rowCount === 1;
  void range;
  return rowSeries;
}

/** OK: write the draft back through the public API. */
export function applySelectData(designer: Designer, data: SelectDataDraft): void {
  const sheet = designer.getWorkbook().getActiveSheet();
  const chart = chartsOf(sheet).get(data.chartName);
  if (!chart) return;
  const range = String(data.range ?? '').trim().replace(/^=/, '');
  if (range) (chart as { dataRange: (value: string) => unknown }).dataRange(range);
  const host = (chart as { series: () => { get: () => unknown[]; remove: (index: number) => void; add: (value: unknown) => void } }).series();
  const current = host.get() ?? [];
  for (let i = current.length - 1; i >= 0; i--) host.remove(i);
  host.add((data.series ?? []).map((item) => ({ name: item.name, values: item.values, xValues: data.categoryRange })));
  designer.invalidate();
}
