import type { IDialogTemplate } from '../types.ts';
import { row, text } from './template-helpers.ts';
import { sr } from './template-resource.ts';

/** "Create Sparklines" dialog: data range + location range (+ formula toggle),
 *  each range with the trial's range-picker button (TASK 68). */
export const sparklineTemplate: IDialogTemplate = {
  templateName: 'createSparklinesDialogTemplate',
  title: sr('createSparklines'),
  modal: true,
  content: [
    {
      type: 'GroupBox',
      text: sr('chooseTheDataThatYouWant'),
      className: 'gc-sparklines-data-group',
      children: [
        row([
          text(sr('sparklineDataRange'), 'gc-dialog-label'),
          {
            type: 'TextEditor',
            bindingPath: 'dataRange',
            className: 'gc-sparklines-data',
          },
          {
            type: 'RangePickButton',
            target: 'dataRange',
            className: 'gc-sparklines-pick',
          },
        ]),
      ],
    },
    {
      type: 'GroupBox',
      text: sr('chooseWhereYouWantTheSparklineToBePlaced'),
      className: 'gc-sparklines-location-group',
      children: [
        row([
          text(sr('sparklineLocationRange'), 'gc-dialog-label'),
          {
            type: 'TextEditor',
            bindingPath: 'locationRange',
            className: 'gc-sparklines-location',
          },
          {
            type: 'RangePickButton',
            target: 'locationRange',
            className: 'gc-sparklines-pick',
          },
        ]),
      ],
    },
    // TASK 93: the trial's dialog shows the `isFormulaSparkline` checkbox (checked);
    // unchecked with LINE/COLUMN/WINLOSS creates classic sparklines instead of formulas.
    {
      type: 'CheckBox',
      bindingPath: 'isFormulaSparkline',
      text: 'isFormulaSparkline',
      className: 'gc-sparklines-formula-check',
    },
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/** TASK 93: the per-type formula-sparkline dialogs (HBar/Bullet/Gauge/Month/...).
 *  The field list comes from `sparkline-dialog-specs.ts` (trial-measured). */
export const formulaSparklineTemplate: IDialogTemplate = {
  templateName: 'formulaSparklineDialogTemplate',
  title: sr('createSparklines'),
  modal: true,
  content: [{ type: 'FormulaSparklineEditor' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
