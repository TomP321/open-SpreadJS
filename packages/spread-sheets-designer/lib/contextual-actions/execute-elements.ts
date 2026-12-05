import type { DesignerApi as Designer } from '../designer-api.ts';
import {
  axisKeyOf,
  axisOf,
  axisTitleText,
  gridAxisKeyOf,
  patchChartAxis,
} from './chart-axes.ts';
import { writeDataLabels } from './chart-model.ts';
import { eachSelectedChart, selectedCharts } from './chart-selection.ts';

export function executeChartElementCommand(d: Designer, name: string): boolean {
  if (
    name.startsWith('axes') ||
    name.startsWith('axisTitles') ||
    name.startsWith('gridLines')
  ) {
    const isTitle = name.startsWith('axisTitles');
    const isGrid = name.startsWith('gridLines');
    eachSelectedChart(d, (chart) => {
      if (/More/.test(name)) {
        d.showFormatChartAreaDialog(chart);
        return;
      }
      const axis = isGrid ? gridAxisKeyOf(name) : axisKeyOf(name);
      if (isTitle) {
        const value = axisOf(chart, axis);
        // Axis option records expose title through an unknown-valued key.
        const title = (value.title as { text?: string } | undefined) ?? {};
        patchChartAxis(chart, axis, {
          title: { ...title, text: title.text ? '' : axisTitleText(name) },
        });
        return;
      }
      if (isGrid) {
        /* The trial's gridline rows name the lines, not the axis object (see gridAxisKeyOf). */
        const key = name.includes('Minor') ? 'minorGridLine' : 'majorGridLine';
        // The selected gridline is a record under a dynamic axis option key.
        const line =
          (axisOf(chart, axis)[key] as { visible?: boolean } | undefined) ?? {};
        patchChartAxis(chart, axis, {
          [key]: { ...line, visible: line.visible !== true },
        });
        return;
      }
      /* Element rows are CHECKABLE menu items: the row applies the OPPOSITE of
       * the current model state (trial: a fresh chart has the vertical axis and
       * its major horizontal gridlines ON, so clicking either row removes them —
       * `.probe/t74/measure24-official.json` flyout section). */
      patchChartAxis(chart, axis, {
        visible: axisOf(chart, axis).visible !== true,
      });
    });
    return true;
  }
  if (name === 'chartTitleNone' || name === 'chartTitleAboveChart') {
    eachSelectedChart(d, (chart) => {
      const current: { text?: string; fontSize?: number } = chart.title() ?? {};
      /* The trial removes the title object entirely; our core keeps an auto-title
       * getter, so "none" is written as an empty 0pt title (invisible, STATUS note). */
      chart.title({
        ...current,
        text:
          name === 'chartTitleAboveChart' ? current.text || 'Chart Title' : '',
        fontSize:
          name === 'chartTitleAboveChart' ? current.fontSize || 18.67 : 0,
      });
    });
    return true;
  }
  if (name === 'chartTitleMoreChartTitleOption') {
    const charts = selectedCharts(d);
    if (charts.length) d.showFormatChartAreaDialog(charts[0]);
    return true;
  }
  if (name.startsWith('dataLabel')) {
    if (/More/.test(name)) {
      const charts = selectedCharts(d);
      if (charts.length) d.showFormatChartAreaDialog(charts[0]);
      return true;
    }
    /* Data-label positions per the contract's DataLabelPosition enum, read from
     * the trial after each row click (measure24-official: center=2 insideBase=3
     * insideEnd=4 outsideEnd=6; "None" only clears the SHOW flag — it keeps the
     * labels' current position, and a fresh chart reads the type default 6). */
    const positions: Record<string, number> = {
      dataLabelsCenter: 2,
      dataLabelsInsideBase: 3,
      dataLabelsInsideEnd: 4,
      dataLabelsOutsideEnd: 6,
      dataLabelShow: 6,
      dataLabelsLeft: 5,
      dataLabelsRight: 7,
      dataLabelsAbove: 8,
      dataLabelsBelow: 1,
      dataLabelBestFit: 0,
    };
    eachSelectedChart(d, (chart) => {
      const current: Record<string, unknown> = chart.dataLabels() ?? {};
      const showValue = name !== 'dataLabelsNone';
      writeDataLabels(
        chart,
        showValue,
        Number(positions[name] ?? current.position ?? 6),
        current,
      );
    });
    return true;
  }
  if (name.startsWith('legend')) {
    if (/More/.test(name)) {
      const charts = selectedCharts(d);
      if (charts.length) d.showFormatChartAreaDialog(charts[0]);
      return true;
    }
    /* The trial writes (measure24): None -> {visible:false, position:2}, then the position rows. */
    const positions: Record<string, number> = {
      legendNone: 2,
      legendRight: 2,
      legendTop: 1,
      legendLeft: 3,
      legendBottom: 4,
    };
    eachSelectedChart(d, (chart) => {
      const current: Record<string, unknown> = chart.legend() ?? {};
      const position = positions[name] ?? 4;
      chart.legend({ ...current, visible: name !== 'legendNone', position });
    });
    return true;
  }
  if (name.startsWith('trendline') || name.startsWith('errorBar')) {
    /* Our core's chart model carries `trendlines`/`errorBars` per series but has
     * no painter for them, and no add-in ships them: the trial's plugin feature. */
    d.notImplementedPlugin(
      name.startsWith('trendline') ? 'Trendline' : 'Error Bars',
    );
    return true;
  }
  return false;
}
