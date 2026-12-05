import type { DesignerApi as Designer } from '../designer-api.ts';
import { applyChartStyle, applyQuickLayout } from './chart-model.ts';
import { chartColorPalettes } from './chart-palettes.ts';
import { chartStylePresets, quickLayoutPresets } from './chart-presets.ts';
import { eachSelectedChart, selectedCharts } from './chart-selection.ts';

export function executeChartCommand(
  d: Designer,
  name: string,
  value: unknown,
): boolean {
  /* ---- Chart Design ---- */
  if (name === 'switchRowColumn') {
    eachSelectedChart(d, (chart) => chart.switchDataOrientation());
    return true;
  }
  if (name === 'selectData') {
    d.showChartCommandDialog('selectData');
    return true;
  }
  if (name === 'changeChartType') {
    d.showChartCommandDialog('changeChartType');
    return true;
  }
  if (name === 'moveChart') {
    d.showChartCommandDialog('moveChart');
    return true;
  }
  if (name === 'chartAltText') {
    d.showChartAltTextDialog();
    return true;
  }
  if (name === 'FormatPane') {
    const charts = selectedCharts(d);
    if (charts.length) {
      d.showFormatChartAreaDialog(charts[0]);
      return true;
    }
    d.executeShapeCommand('shapeFormatPane');
    return true;
  }
  if (name === 'quickLayout' || name === 'quickLayoutListContent') {
    // Gallery values can carry the layout identifier in an otherwise opaque object.
    const raw = Number(
      typeof value === 'object'
        ? (value as { layout?: unknown })?.layout
        : value,
    );
    const index = Number.isFinite(raw) && raw >= 1 && raw <= 10 ? raw : 1;
    const preset = quickLayoutPresets[index - 1];
    eachSelectedChart(d, (chart) => applyQuickLayout(chart, preset));
    return true;
  }
  if (name === 'changeColors') {
    const palette =
      chartColorPalettes[String(value ?? 'colorfulPalette1')] ??
      chartColorPalettes.colorfulPalette1;
    eachSelectedChart(d, (chart) => chart.colorScheme(palette));
    return true;
  }
  if (name === 'chartStyle') {
    const raw = Number(value ?? 1);
    const index = Number.isFinite(raw) && raw >= 1 && raw <= 6 ? raw : 1;
    eachSelectedChart(d, (chart) =>
      applyChartStyle(chart, chartStylePresets[index - 1]),
    );
    return true;
  }
  if (
    name === 'addChartElement' ||
    name === 'axes' ||
    name === 'axisTitles' ||
    name === 'chartTitle' ||
    name === 'gridLines' ||
    name === 'dataLabels' ||
    name === 'legend' ||
    name === 'errorBars' ||
    name === 'trendline'
  ) {
    /* The launcher rows only open their flyout (the trial does the same). */
    return true;
  }
  return false;
}
