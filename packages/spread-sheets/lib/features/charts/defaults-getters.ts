import type { JsonRecord } from './types.ts';

/** Default getter objects exactly as the trial's public getters report them. */
export const GETTER_DEFAULTS: Record<string, JsonRecord> = {
  title: {
    text: '',
    color: 'rgb(89,89,89)',
    transparency: 0,
    backColor: 'transparent',
    backColorTransparency: 0,
    fontFamily: 'Calibri',
    fontSize: 18.67,
    bold: false,
  },
  legend: {
    visible: true,
    position: 4,
    borderStyle: { transparency: 0, color: 'rgb(0,0,0)', dashStyle: 0 },
    backColor: '',
    backColorTransparency: 0,
    color: 'rgba(89,89,89,1)',
    fontFamily: 'Calibri',
    fontSize: 12,
  },
  chartArea: {
    backColor: 'background 1 0',
    backColorTransparency: 0,
    color: 'text 1 35',
    transparency: 0,
    fontFamily: 'Calibri',
    fontSize: 13.33,
    border: { color: 'text 1 85', transparency: 0, width: 1, dashStyle: 0 },
  },
  plotArea: {
    backColor: '',
    backColorTransparency: 0,
    border: { color: '', transparency: 0, width: 1, dashStyle: 0 },
  },
  dataLabels: {
    showValue: false,
    showSeriesName: false,
    showCategoryName: false,
    showDataLabelsRange: false,
  },
  seriesDataLabels: {
    showValue: false,
    showSeriesName: false,
    showCategoryName: false,
    showDataLabelsRange: false,
  },
  axisLine: { color: 'text 1 85', width: 1, transparency: 0 },
  axisStyle: {
    color: 'rgb(89,89,89)',
    fontFamily: 'Calibri',
    fontSize: 12,
    transparency: 0,
  },
  seriesBorderBar: {
    color: 'rgb(0,0,0)',
    transparency: 0,
    lineType: 0,
    width: 0,
  },
  seriesBorderPie: {
    color: 'rgb(255,255,255)',
    transparency: 0,
    lineType: 0,
    width: 2,
  },
  seriesBorderLine: { color: '', transparency: 0, lineType: 0, width: 2 },
};
