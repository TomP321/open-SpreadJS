import type { Spec } from './builders.ts';
import { r } from './builders.ts';

export const chartCommandSpecs: Record<string, Spec> = {
  /* Chart Design ---------------------------------------------------------- */
  /* Button widths are the trial's rendered control boxes (measure29-official.json /
   * measure9-official.json DOM geometry); our host maps maxWidth onto that width. */
  addChartElement: {
    text: r('ribbon.chartDesign.addChartElementText'),
    title: r('ribbon.chartDesign.addChartElementTitle'),
    iconClass: 'ribbon-button-add-chart-element',
    bigButton: true,
    maxWidth: 72,
  },
  axes: {
    text: r('addChartElement.axes.axes'),
    title: r('addChartElement.axes.axes'),
    iconClass: 'ribbon-control-dropdown-axes',
  },
  axesPrimaryHorizontal: {
    text: r('addChartElement.primaryHorizontal'),
    title: r('addChartElement.primaryHorizontal'),
    iconClass: 'ribbon-control-dropdown-axes',
  },
  axesPrimaryVertical: {
    text: r('addChartElement.primaryVertical'),
    title: r('addChartElement.primaryVertical'),
    iconClass: 'ribbon-control-dropdown-axes',
  },
  axesSecondaryHorizontal: {
    text: r('addChartElement.secondaryHorizontal'),
    title: r('addChartElement.secondaryHorizontal'),
    iconClass: 'ribbon-control-dropdown-axes',
  },
  axesSecondaryVertical: {
    text: r('addChartElement.secondaryVertical'),
    title: r('addChartElement.secondaryVertical'),
    iconClass: 'ribbon-control-dropdown-axes',
  },
  axesMoreAxisOption: {
    text: r('addChartElement.axes.moreAxisOption'),
    title: r('addChartElement.axes.moreAxisOption'),
  },
  axisTitles: {
    text: r('addChartElement.axisTitles.axisTitles'),
    title: r('addChartElement.axisTitles.axisTitles'),
    iconClass: 'ribbon-control-dropdown-axistitles',
  },
  axisTitlesPrimaryHorizontal: {
    text: r('addChartElement.primaryHorizontal'),
    title: r('addChartElement.primaryHorizontal'),
    iconClass: 'ribbon-control-dropdown-axistitles',
  },
  axisTitlesPrimaryVertical: {
    text: r('addChartElement.primaryVertical'),
    title: r('addChartElement.primaryVertical'),
    iconClass: 'ribbon-control-dropdown-axistitles',
  },
  axisTitlesSecondaryHorizontal: {
    text: r('addChartElement.secondaryHorizontal'),
    title: r('addChartElement.secondaryHorizontal'),
    iconClass: 'ribbon-control-dropdown-axistitles',
  },
  axisTitlesSecondaryVertical: {
    text: r('addChartElement.secondaryVertical'),
    title: r('addChartElement.secondaryVertical'),
    iconClass: 'ribbon-control-dropdown-axistitles',
  },
  axisTitlesMoreAxisTitlesOption: {
    text: r('addChartElement.axisTitles.moreAxisTitlesOption'),
    title: r('addChartElement.axisTitles.moreAxisTitlesOption'),
  },
  chartTitle: {
    text: r('addChartElement.chartTitle.chartTitle'),
    title: r('addChartElement.chartTitle.chartTitle'),
    iconClass: 'ribbon-control-dropdown-charttitle',
  },
  chartTitleNone: {
    text: r('addChartElement.none'),
    title: r('addChartElement.none'),
    iconClass: 'ribbon-control-dropdown-charttitle',
  },
  chartTitleAboveChart: {
    text: r('addChartElement.aboveChart'),
    title: r('addChartElement.aboveChart'),
    iconClass: 'ribbon-control-dropdown-charttitle',
  },
  chartTitleMoreChartTitleOption: {
    text: r('addChartElement.chartTitle.moreChartTitleOption'),
    title: r('addChartElement.chartTitle.moreChartTitleOption'),
  },
  errorBars: {
    text: r('addChartElement.errorBar.errorBar'),
    title: r('addChartElement.errorBar.errorBar'),
    iconClass: 'ribbon-control-dropdown-errorbar',
  },
  errorBarNone: {
    text: r('addChartElement.none'),
    title: r('addChartElement.none'),
    iconClass: 'ribbon-control-dropdown-errorbar',
  },
  errorBarStandardError: {
    text: r('addChartElement.errorBarStandardError'),
    title: r('addChartElement.errorBarStandardError'),
    iconClass: 'ribbon-control-dropdown-errorbar',
  },
  errorBarPercentage: {
    text: r('addChartElement.errorBarPercentage'),
    title: r('addChartElement.errorBarPercentage'),
    iconClass: 'ribbon-control-dropdown-errorbar',
  },
  errorBarStandardDeviation: {
    text: r('addChartElement.errorBarStandardDeviation'),
    title: r('addChartElement.errorBarStandardDeviation'),
    iconClass: 'ribbon-control-dropdown-errorbar',
  },
  errorBarMoreOption: {
    text: r('addChartElement.errorBar.moreErrorBarOption'),
    title: r('addChartElement.errorBar.moreErrorBarOption'),
  },
  gridLines: {
    text: r('addChartElement.gridLines.gridLines'),
    title: r('addChartElement.gridLines.gridLines'),
    iconClass: 'ribbon-control-dropdown-gridlines',
  },
  gridLinesPrimaryMajorHorizontal: {
    text: r('addChartElement.primaryMajorHorizontal'),
    title: r('addChartElement.primaryMajorHorizontal'),
    iconClass: 'ribbon-control-dropdown-gridlines',
  },
  gridLinesPrimaryMajorVertical: {
    text: r('addChartElement.primaryMajorVertical'),
    title: r('addChartElement.primaryMajorVertical'),
    iconClass: 'ribbon-control-dropdown-gridlines',
  },
  gridLinesPrimaryMinorHorizontal: {
    text: r('addChartElement.primaryMinorHorizontal'),
    title: r('addChartElement.primaryMinorHorizontal'),
    iconClass: 'ribbon-control-dropdown-gridlines',
  },
  gridLinesPrimaryMinorVertical: {
    text: r('addChartElement.primaryMinorVertical'),
    title: r('addChartElement.primaryMinorVertical'),
    iconClass: 'ribbon-control-dropdown-gridlines',
  },
  gridLinesSecondaryMajorHorizontal: {
    text: r('addChartElement.secondaryMajorHorizontal'),
    title: r('addChartElement.secondaryMajorHorizontal'),
    iconClass: 'ribbon-control-dropdown-gridlines',
  },
  gridLinesSecondaryMajorVertical: {
    text: r('addChartElement.secondaryMajorVertical'),
    title: r('addChartElement.secondaryMajorVertical'),
    iconClass: 'ribbon-control-dropdown-gridlines',
  },
  gridLinesSecondaryMinorHorizontal: {
    text: r('addChartElement.secondaryMinorHorizontal'),
    title: r('addChartElement.secondaryMinorHorizontal'),
    iconClass: 'ribbon-control-dropdown-gridlines',
  },
  gridLinesSecondaryMinorVertical: {
    text: r('addChartElement.secondaryMinorVertical'),
    title: r('addChartElement.secondaryMinorVertical'),
    iconClass: 'ribbon-control-dropdown-gridlines',
  },
  gridLinesMoreGridLinesOption: {
    text: r('addChartElement.gridLines.moreGridLinesOption'),
    title: r('addChartElement.gridLines.moreGridLinesOption'),
  },
  dataLabels: {
    text: r('addChartElement.dataLabels.dataLabels'),
    title: r('addChartElement.dataLabels.dataLabels'),
    iconClass: 'ribbon-control-dropdown-datalabels',
  },
  dataLabelsNone: {
    text: r('addChartElement.none'),
    title: r('addChartElement.none'),
    iconClass: 'ribbon-control-dropdown-datalabels',
  },
  dataLabelsCenter: {
    text: r('addChartElement.center'),
    title: r('addChartElement.center'),
    iconClass: 'ribbon-control-dropdown-datalabels',
  },
  dataLabelsInsideBase: {
    text: r('addChartElement.insideBase'),
    title: r('addChartElement.insideBase'),
    iconClass: 'ribbon-control-dropdown-datalabels',
  },
  dataLabelsInsideEnd: {
    text: r('addChartElement.insideEnd'),
    title: r('addChartElement.insideEnd'),
    iconClass: 'ribbon-control-dropdown-datalabels',
  },
  dataLabelsOutsideEnd: {
    text: r('addChartElement.outsideEnd'),
    title: r('addChartElement.outsideEnd'),
    iconClass: 'ribbon-control-dropdown-datalabels',
  },
  /* TASK 116: the positions the trial offers for the line/scatter/bubble and pie families. */
  dataLabelsLeft: {
    text: r('addChartElement.left'),
    title: r('addChartElement.left'),
    iconClass: 'ribbon-control-dropdown-datalabels',
  },
  dataLabelsRight: {
    text: r('addChartElement.right'),
    title: r('addChartElement.right'),
    iconClass: 'ribbon-control-dropdown-datalabels',
  },
  dataLabelsAbove: {
    text: r('addChartElement.above'),
    title: r('addChartElement.above'),
    iconClass: 'ribbon-control-dropdown-datalabels',
  },
  dataLabelsBelow: {
    text: r('addChartElement.below'),
    title: r('addChartElement.below'),
    iconClass: 'ribbon-control-dropdown-datalabels',
  },
  dataLabelBestFit: {
    text: r('addChartElement.bestFit'),
    title: r('addChartElement.bestFit'),
    iconClass: 'ribbon-control-dropdown-datalabels',
  },
  dataLabelShow: {
    text: r('addChartElement.show'),
    title: r('addChartElement.show'),
    iconClass: 'ribbon-control-dropdown-datalabels',
  },
  dataLabelsMoreDataLabelsOption: {
    text: r('addChartElement.dataLabels.moreDataLabelsOption'),
    title: r('addChartElement.dataLabels.moreDataLabelsOption'),
  },
  legend: {
    text: r('addChartElement.legend.legend'),
    title: r('addChartElement.legend.legend'),
    iconClass: 'ribbon-control-dropdown-legend',
  },
  legendNone: {
    text: r('addChartElement.none'),
    title: r('addChartElement.none'),
    iconClass: 'ribbon-control-dropdown-legend',
  },
  legendRight: {
    text: r('addChartElement.right'),
    title: r('addChartElement.right'),
    iconClass: 'ribbon-control-dropdown-legend',
  },
  legendTop: {
    text: r('addChartElement.top'),
    title: r('addChartElement.top'),
    iconClass: 'ribbon-control-dropdown-legend',
  },
  legendLeft: {
    text: r('addChartElement.left'),
    title: r('addChartElement.left'),
    iconClass: 'ribbon-control-dropdown-legend',
  },
  legendBottom: {
    text: r('addChartElement.bottom'),
    title: r('addChartElement.bottom'),
    iconClass: 'ribbon-control-dropdown-legend',
  },
  legendMoreLegendOption: {
    text: r('addChartElement.legend.moreLegendOption'),
    title: r('addChartElement.legend.moreLegendOption'),
  },
  trendline: {
    text: r('addChartElement.trendline.trendline'),
    title: r('addChartElement.trendline.trendline'),
    iconClass: 'ribbon-control-dropdown-trendline',
  },
  trendlineNone: {
    text: r('addChartElement.none'),
    title: r('addChartElement.none'),
    iconClass: 'ribbon-control-dropdown-trendline',
  },
  trendlineLinear: {
    text: r('addChartElement.trendlineLinear'),
    title: r('addChartElement.trendlineLinear'),
    iconClass: 'ribbon-control-dropdown-trendline',
  },
  trendlineExponential: {
    text: r('addChartElement.trendlineExponential'),
    title: r('addChartElement.trendlineExponential'),
    iconClass: 'ribbon-control-dropdown-trendline',
  },
  trendlineLinearForecast: {
    text: r('addChartElement.trendlineLinearForecast'),
    title: r('addChartElement.trendlineLinearForecast'),
    iconClass: 'ribbon-control-dropdown-trendline',
  },
  trendlineMovingAverage: {
    text: r('addChartElement.trendlineMovingAverage'),
    title: r('addChartElement.trendlineMovingAverage'),
    iconClass: 'ribbon-control-dropdown-trendline',
  },
  trendlineMoreOption: {
    text: r('addChartElement.trendline.moreTrendlineOption'),
    title: r('addChartElement.trendline.moreTrendlineOption'),
  },
  /* Button widths are the trial's rendered control boxes (measure29-official.json /
   * measure9-official.json DOM geometry); our host maps maxWidth onto that width. */
  quickLayout: {
    text: r('ribbon.chartDesign.quickLayoutText'),
    title: r('ribbon.chartDesign.quickLayoutTitle'),
    iconClass: 'ribbon-button-quick-layout',
    bigButton: true,
    maxWidth: 72,
  },
  quickLayoutListContent: {
    text: r('ribbon.chartDesign.layoutList'),
    title: r('ribbon.chartDesign.layoutList'),
    type: 'listContent',
    maxWidth: 190,
  },
  changeColors: {
    text: r('ribbon.chartDesign.changeColors'),
    title: r('ribbon.chartDesign.changeColors'),
    type: 'dropdown',
    iconClass: 'ribbon-button-change-colors',
    bigButton: true,
    maxWidth: 72,
    dropdownMaxWidth: 225,
  },
  chartStyle: {
    text: r('ribbon.chartDesign.chartStylesText'),
    title: r('ribbon.chartDesign.chartStyles'),
    type: 'dropdown',
    iconClass: 'ribbon-button-chart-styles',
    bigButton: true,
    maxWidth: 72,
    dropdownMaxWidth: 905,
  },
  switchRowColumn: {
    text: r('ribbon.chartDesign.switchRowColumnText'),
    title: r('ribbon.chartDesign.switchRowColumnTitle'),
    iconClass: 'ribbon-button-switch-row-column',
    bigButton: true,
    maxWidth: 70,
  },
  selectData: {
    text: r('ribbon.chartDesign.selectDataText'),
    title: r('ribbon.chartDesign.selectDataTitle'),
    iconClass: 'ribbon-button-selectData',
    bigButton: true,
    maxWidth: 70,
  },
  changeChartType: {
    text: r('ribbon.chartDesign.changeChartTypeText'),
    title: r('ribbon.chartDesign.changeChartTypeTitle'),
    iconClass: 'ribbon-button-change-chart-type',
    bigButton: true,
    maxWidth: 70,
  },
  moveChart: {
    text: r('ribbon.chartDesign.moveChartText'),
    title: r('ribbon.chartDesign.moveChartTitle'),
    iconClass: 'ribbon-button-move-chart',
    bigButton: true,
    maxWidth: 70,
  },
  chartAltText: {
    text: r('ribbon.chartDesign.chartAltText'),
    title: r('ribbon.chartDesign.chartAltText'),
    iconClass: 'ribbon-button-chart-alt-text',
    bigButton: true,
    maxWidth: 51,
  },
  /** Shared by Shape Format and Chart Design (trial command `FormatPane`). */
  FormatPane: {
    text: r('ribbon.shapeDesign.formatPane'),
    title: r('ribbon.shapeDesign.displayFormatPane'),
    type: 'button',
    iconClass: 'ribbon-button-formatPane',
    bigButton: true,
    maxWidth: 70,
  },
};
