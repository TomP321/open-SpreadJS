import type { IDialogTemplate } from '../types.ts';
import { TemplateNames } from '../names-generated.ts';
import { editor, number, row, text } from './template-helpers.ts';
import { sr } from './template-resource.ts';

export const goalSeekTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.GoalSeekDialogTemplate ?? 'GoalSeekDialogTemplate',
  title: sr('goalSeek'),
  modal: true,
  content: [
    row([
      text(sr('setCell'), 'gc-dialog-label'),
      editor('formulaCell', 'gc-goal-cell'),
      {
        type: 'RangePickButton',
        target: 'formulaCell',
        className: 'gc-goal-pick',
      },
    ]),
    row([
      text(sr('toValue'), 'gc-dialog-label'),
      editor('goal', 'gc-goal-value'),
    ]),
    row([
      text(sr('byChangingCell'), 'gc-dialog-label'),
      editor('changingCell', 'gc-goal-changing'),
      {
        type: 'RangePickButton',
        target: 'changingCell',
        className: 'gc-goal-pick',
      },
    ]),
    { type: 'LabelLine', className: 'gc-goal-separator' },
    row([
      text(sr('maximumIterations'), 'gc-dialog-label'),
      number('maxIterations', 'gc-goal-iterations'),
    ]),
    row([
      text(sr('tolerance'), 'gc-dialog-label'),
      number('tolerance', 'gc-goal-tolerance'),
    ]),
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/* TASK 108 (trial probe): after the search the trial shows a "Goal Seek Status" dialog
 * ("Goal Seeking with Cell $H$2 found a solution." / "... may not have found a solution.",
 * Target value: / Current value:, Step and Pause buttons, OK / Cancel).
 * The body rows are text entries passed via dialog data (the host renders `content`
 * entries; text entries read the data object by key). */
export const goalSeekStatusTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.GoalSeekStatusDialogTemplate ??
    'GoalSeekStatusDialogTemplate',
  title: sr('goalSeekStatus'),
  modal: true,
  content: [
    text('{goalSeekMessage}', 'gc-goal-seek-message'),
    row([
      text(sr('goalSeekTargetValue'), 'gc-dialog-label'),
      text('{goalSeekTarget}', 'gc-goal-seek-value'),
    ]),
    row([
      text(sr('goalSeekCurrentValue'), 'gc-dialog-label'),
      text('{goalSeekCurrent}', 'gc-goal-seek-value'),
    ]),
  ],
  buttons: [
    // The trial's solver is async and these control it; ours runs synchronously, so both
    // render in the trial's disabled end-state (they are inert but present in the layout).
    {
      text: sr('goalSeekStep'),
      closeAfterClick: false,
      className: 'gc-goal-seek-step',
      disabled: true,
    },
    {
      text: sr('goalSeekPause'),
      closeAfterClick: false,
      className: 'gc-goal-seek-pause',
      disabled: true,
    },
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
