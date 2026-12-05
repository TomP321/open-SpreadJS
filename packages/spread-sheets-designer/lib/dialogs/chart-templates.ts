import type { IDialogTemplate, IComponentRenderType } from '../types.ts';
import { col, row, text } from './template-helpers.ts';
import { sr } from './template-resource.ts';

export const changeChartTypeTemplate: IDialogTemplate = {
  templateName: 'changeChartTypeDialogTemplate',
  title: sr('changeChartType'),
  modal: true,
  content: [{ type: 'ChangeChartTypeEditor' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
/* TASK 109: the Insert ▸ Charts dialog (trial "Insert Chart", measured 658x568). */
export const insertChartTemplate: IDialogTemplate = {
  templateName: 'insertChartDialogTemplate',
  title: sr('insertChart'),
  modal: true,
  content: [{ type: 'InsertChartEditor' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
export const selectDataTemplate: IDialogTemplate = {
  templateName: 'selectDataDialogTemplate',
  title: sr('selectDataSource'),
  modal: true,
  /* TASK 116: the trial's full Select Data Source body (series list, axis labels, switch). */
  content: [{ type: 'SelectDataEditor' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
/* TASK 116: the Select Data sub-dialogs the trial opens from it (213x181 Add/Edit Series,
 * the axis-label range editor and Hidden and Empty Cell Settings). */
const seriesFields: IComponentRenderType[] = [
  col([
    text(sr('seriesName'), 'gc-dialog-label'),
    { type: 'TextEditor', bindingPath: 'name', className: 'sd-series-field' },
  ]),
  col([
    text(sr('seriesYValues'), 'gc-dialog-label'),
    { type: 'TextEditor', bindingPath: 'values', className: 'sd-series-field' },
  ]),
];
export const addSeriesTemplate: IDialogTemplate = {
  templateName: 'addSeriesDialogTemplate',
  title: sr('addSeries'),
  modal: true,
  content: seriesFields,
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
export const editSeriesTemplate: IDialogTemplate = {
  templateName: 'editSeriesDialogTemplate',
  title: sr('editSeries'),
  modal: true,
  content: seriesFields,
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
export const categoryLabelsTemplate: IDialogTemplate = {
  templateName: 'chartCategoryLabelsDialogTemplate',
  title: sr('axisLabels'),
  modal: true,
  content: [
    row([
      text(sr('axisLabelsRange'), 'gc-dialog-label'),
      { type: 'TextEditor', bindingPath: 'range' },
    ]),
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
export const hiddenEmptyCellsTemplate: IDialogTemplate = {
  templateName: 'hiddenEmptyCellsDialogTemplate',
  title: sr('hiddenEmptyCellSettings'),
  modal: true,
  content: [{ type: 'HiddenEmptyCellsEditor' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
export const moveChartTemplate: IDialogTemplate = {
  templateName: 'moveChartDialogTemplate',
  title: sr('moveChart'),
  modal: true,
  content: [
    text(sr('chooseWhereYouWantTheChartToBePlaced')),
    { type: 'MoveChartBody' },
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
export const formatChartAreaTemplate: IDialogTemplate = {
  templateName: 'formatChartAreaDialogTemplate',
  title: sr('formatChartArea'),
  modal: true,
  content: [
    row([
      text(sr('fillColor'), 'gc-dialog-label'),
      { type: 'ColorPicker', bindingPath: 'fill' },
    ]),
    row([
      text(sr('borderColor'), 'gc-dialog-label'),
      { type: 'ColorPicker', bindingPath: 'stroke' },
    ]),
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
