import type { IButtonGroup } from '../types.ts';
import { dir, dropdown, g, sep } from './builders.ts';

/* ----------------------------------------------------------- Chart Design --- */

/** "Add Chart Element": the trial nests one flyout per chart element (TASK 74). */
export const chartDesignGroups: IButtonGroup[] = [
  g(
    'Chart Layouts',
    'ribbon-thumbnail-chartlayouts',
    {
      children: [
        dir('horizontal', [
          dropdown('addChartElement', [
            dropdown('axes', [
              'axesPrimaryHorizontal',
              'axesPrimaryVertical',
              'axesSecondaryHorizontal',
              'axesSecondaryVertical',
              sep(),
              'axesMoreAxisOption',
            ]),
            dropdown('axisTitles', [
              'axisTitlesPrimaryHorizontal',
              'axisTitlesPrimaryVertical',
              'axisTitlesSecondaryHorizontal',
              'axisTitlesSecondaryVertical',
              sep(),
              'axisTitlesMoreAxisTitlesOption',
            ]),
            dropdown('chartTitle', [
              'chartTitleNone',
              'chartTitleAboveChart',
              sep(),
              'chartTitleMoreChartTitleOption',
            ]),
            /* TASK 116 row order re-measured on the trial (`?side=official`, the flyout opened
             * for each chart type; rows read top-to-bottom from the DOM): Axes, Axis Titles,
             * Chart Title, Error Bars, GridLines, Data Labels, Legend, Trendline. The list is
             * only the FULL set: `addChartElementMenuRows()` prunes it per chart type like the
             * trial does (see `t116-chartmenus.ts` probe data). */
            dropdown('errorBars', [
              'errorBarNone',
              'errorBarStandardError',
              'errorBarPercentage',
              'errorBarStandardDeviation',
              sep(),
              'errorBarMoreOption',
            ]),
            dropdown('gridLines', [
              'gridLinesPrimaryMajorHorizontal',
              'gridLinesPrimaryMajorVertical',
              'gridLinesPrimaryMinorHorizontal',
              'gridLinesPrimaryMinorVertical',
              'gridLinesSecondaryMajorHorizontal',
              'gridLinesSecondaryMajorVertical',
              'gridLinesSecondaryMinorHorizontal',
              'gridLinesSecondaryMinorVertical',
              sep(),
              'gridLinesMoreGridLinesOption',
            ]),
            dropdown('dataLabels', [
              'dataLabelsNone',
              'dataLabelsCenter',
              'dataLabelsInsideBase',
              'dataLabelsInsideEnd',
              'dataLabelsOutsideEnd',
              'dataLabelsLeft',
              'dataLabelsRight',
              'dataLabelsAbove',
              'dataLabelsBelow',
              'dataLabelBestFit',
              sep(),
              'dataLabelShow',
              sep(),
              'dataLabelsMoreDataLabelsOption',
            ]),
            dropdown('legend', [
              'legendNone',
              'legendRight',
              'legendTop',
              'legendLeft',
              'legendBottom',
              sep(),
              'legendMoreLegendOption',
            ]),
            dropdown('trendline', [
              'trendlineNone',
              'trendlineLinear',
              'trendlineExponential',
              'trendlineLinearForecast',
              'trendlineMovingAverage',
              sep(),
              'trendlineMoreOption',
            ]),
          ]),
          dropdown('quickLayout', ['quickLayoutListContent'], {
            dropdownMaxWidth: 190,
          }),
        ]),
      ],
    },
    { class: 'rb-chart-layouts' },
  ),
  g(
    'Chart Styles',
    'ribbon-thumbnail-chartstyles',
    { commands: ['changeColors', 'chartStyle'] },
    { class: 'rb-chart-styles' },
  ),
  g(
    'Data',
    'ribbon-thumbnail-chartdata',
    { commands: ['switchRowColumn', 'selectData'] },
    { class: 'rb-chart-data' },
  ),
  g(
    'Type',
    'ribbon-thumbnail-charttype',
    { commands: ['changeChartType'] },
    { class: 'rb-chart-type' },
  ),
  g(
    'Location',
    'ribbon-thumbnail-chartlocation',
    { commands: ['moveChart'] },
    { class: 'rb-chart-location' },
  ),
  g(
    'Accessibility',
    'ribbon-thumbnail-chart-alt-text',
    { commands: ['chartAltText'] },
    { class: 'rb-chart-accessibility' },
  ),
  g(
    'Format Pane',
    'ribbon-thumbnail-formatPane',
    { commands: ['FormatPane'] },
    { class: 'rb-chart-format-pane' },
  ),
];
