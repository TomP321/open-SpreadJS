import type { GC } from '@mescius/spread-sheets';
import { chartInternals } from '../core-internals.ts';
import type { ChartLayoutPreset } from './chart-presets.ts';

/**
 * The chartSpace title node as the designer's title rows wrote it. A fresh chart
 * carries no `title` node (the core getter synthesizes the auto "Chart Title");
 * `chartTitleNone` leaves a node whose text is empty and sized 0 — that is the
 * state the ribbon reports as "title removed" (trial removes the node itself;
 * see STATUS TASK 74 "known gaps").
 */
export function chartTitleRemoved(chart: GC.Spread.Sheets.Charts.Chart): boolean {
  interface TextBlock { t?: unknown; rPr?: { sz?: number } }
  interface TextBody { p?: { elements?: TextBlock[]; pPr?: { defRPr?: { sz?: number } } }[] }
  const space = chartInternals(chart)?._space as { chart?: { title?: { tx?: { rich?: TextBody }; txPr?: TextBody } } } | undefined;
  const title = space?.chart?.title;
  if (!title) return false;
  const body = title.tx?.rich ?? title.txPr;
  const first = body?.p?.[0];
  const text = String(first?.elements?.[0]?.t ?? '').trim();
  const size = Number(first?.elements?.[0]?.rPr?.sz ?? first?.pPr?.defRPr?.sz ?? 18.67);
  return text === '' && size === 0;
}

/** Writes one Quick Layout as the absolute chart state the trial applies. */
export function applyQuickLayout(chart: GC.Spread.Sheets.Charts.Chart, preset: ChartLayoutPreset): void {
  const title = (chart.title() as Record<string, unknown> | undefined) ?? {};
  chart.title({ ...title, text: preset.title ? String(title.text || 'Chart Title') : '', fontSize: preset.title ? Number(title.fontSize || 18.67) : 0 });
  const legend = (chart.legend() as Record<string, unknown> | undefined) ?? {};
  chart.legend({ ...legend, visible: preset.legendVisible, position: preset.legendPosition });
  const labels = (chart.dataLabels() as Record<string, unknown> | undefined) ?? {};
  writeDataLabels(chart, preset.labelsShow, preset.labelsPosition, labels);
  const axes = { ...((chart.axes() as Record<string, unknown> | undefined) ?? {}) };
  for (const patch of preset.axes) {
    const axis = { ...((axes[patch.key] as Record<string, unknown> | undefined) ?? {}) };
    if (patch.visible !== undefined) axis.visible = patch.visible;
    if (patch.major !== undefined) axis.majorGridLine = { ...((axis.majorGridLine as Record<string, unknown> | undefined) ?? {}), visible: patch.major };
    if (patch.minor !== undefined) axis.minorGridLine = { ...((axis.minorGridLine as Record<string, unknown> | undefined) ?? {}), visible: patch.minor };
    if (patch.titleText !== undefined) axis.title = { ...((axis.title as Record<string, unknown> | undefined) ?? {}), text: patch.titleText };
    axes[patch.key] = axis;
  }
  chart.axes(axes as GC.Spread.Sheets.Charts.IAxes);
}

/** Writes one Chart Style; the grid-line and color choices are the trial's own
 *  (`chartArea().backColor` values read through the public API, measure24-official). */
export function applyChartStyle(chart: GC.Spread.Sheets.Charts.Chart, preset: { pcMajor: boolean; pvMajor: boolean; legendPosition: number; labelsShow: boolean; chartBack: string; chartInk: string }): void {
  /* The trial reports the default fill as the getter token `background 1 0`; the
   * core round-trips that read state only when the fill is cleared (`.probe/t74/core31.mjs`),
   * so the no-fill presets write 'transparent'. */
  const back = preset.chartBack === 'background 1 0' ? 'transparent' : preset.chartBack;
  const area = (chart.chartArea() as Record<string, unknown> | undefined) ?? {};
  chart.chartArea({ ...area, backColor: back, color: preset.chartInk });
  const legend = (chart.legend() as Record<string, unknown> | undefined) ?? {};
  chart.legend({ ...legend, visible: true, position: preset.legendPosition });
  const labels = (chart.dataLabels() as Record<string, unknown> | undefined) ?? {};
  writeDataLabels(chart, preset.labelsShow, 6, labels);
  const axes = { ...((chart.axes() as Record<string, unknown> | undefined) ?? {}) };
  for (const [key, major] of [['primaryCategory', preset.pcMajor], ['primaryValue', preset.pvMajor]] as const) {
    const axis = { ...((axes[key] as Record<string, unknown> | undefined) ?? {}) };
    axis.majorGridLine = { ...((axis.majorGridLine as Record<string, unknown> | undefined) ?? {}), visible: major };
    axes[key] = axis;
  }
  chart.axes(axes as GC.Spread.Sheets.Charts.IAxes);
}
/**
 * Write the chart's data labels as an ABSOLUTE state. The chart-level `dataLabels()`
 * setter keeps flags a series already set (trial merge quirk, core `dlabels.ts`
 * `overwrite`), so "labels off" first clears the series `dLbls` nodes — the next
 * write then recreates the entry the trial reads back for `dataLabelsNone`
 * (`{showValue:false, position:6}`, measure24-official flyout).
 */
export function writeDataLabels(chart: GC.Spread.Sheets.Charts.Chart, showValue: boolean, position: number, current?: Record<string, unknown>): void {
  if (!showValue) {
    const space = chartInternals(chart)?._space as { chart?: { plotArea?: { chartGroups?: { ser?: { dLbls?: unknown }[] }[] } } } | undefined;
    for (const group of space?.chart?.plotArea?.chartGroups ?? []) for (const ser of group.ser ?? []) delete ser.dLbls;
  }
  chart.dataLabels({ ...(current ?? chart.dataLabels() ?? {}), showValue, position });
}
