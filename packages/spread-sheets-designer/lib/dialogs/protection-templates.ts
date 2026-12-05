import type { IDialogTemplate } from '../types.ts';
import { TemplateNames } from '../names-generated.ts';
import { check, editor, row, text } from './template-helpers.ts';
import { sr } from './template-resource.ts';

/** TASK 68: the trial's Zoom dialog is a narrow single column: a bordered
 *  "Magnification" group with the presets, Fit selection and Custom + %. */
export const zoomTemplate: IDialogTemplate = {
  templateName: TemplateNames.ZoomDialogTemplate ?? 'zoomDialogTemplate',
  title: sr('zoom'),
  modal: true,
  content: [
    {
      type: 'GroupBox',
      text: sr('magnification'),
      className: 'gc-zoom-group',
      children: [
        {
          type: 'ZoomMagnification',
          bindingPath: 'choice',
          className: 'gc-zoom-radio-group',
        },
      ],
    },
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/** The official dialog lists these 18 permission rows in this exact order. */
export const protectSheetTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.ProtectSheetDialogTemplate ?? 'protectSheetDialogTemplate',
  title: sr('protectSheet'),
  modal: true,
  content: [
    text(
      sr('passwordToUnprotectSheetOptional'),
      'gc-dialog-label gc-protect-password-label',
    ),
    {
      type: 'TextEditor',
      bindingPath: 'password',
      className: 'gc-protect-password',
      placeholder: sr('passwordToUnprotectSheetOptional'),
    },
    text(
      sr('allowAllUsersOfThisWorksheetTo'),
      'gc-dialog-label gc-protect-allow-label',
    ),
    check('allowSelectLockedCells', sr('selectLockedCells')),
    check('allowSelectUnlockedCells', sr('selectUnlockedCells')),
    check('formatCells', sr('formatCells2')),
    check('allowSort', sr('sort')),
    check('allowFilter', sr('useAutoFilter')),
    check('allowResizeRows', sr('resizeRows')),
    check('allowResizeColumns', sr('resizeColumns')),
    check('allowUsePivotTable', sr('usePivotTable')),
    check('allowEditObjects', sr('editObjects')),
    check('allowEditScenarios', sr('editScenarios')),
    check('allowDragInsertRows', sr('dragInsertRows')),
    check('allowDragInsertColumns', sr('dragInsertColumns')),
    check('allowInsertRows', sr('insertRows')),
    check('allowInsertColumns', sr('insertColumns')),
    check('allowDeleteRows', sr('deleteRows')),
    check('allowDeleteColumns', sr('deleteColumns')),
    check('formatRows', sr('formatRows')),
    check('formatColumns', sr('formatColumns')),
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

export const unprotectSheetTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.UnprotectSheetDialogTemplate ??
    'unprotectSheetDialogTemplate',
  title: sr('unprotectSheet'),
  modal: true,
  content: [
    row([
      text(sr('password'), 'gc-dialog-label'),
      {
        type: 'TextEditor',
        bindingPath: 'password',
        className: 'gc-unprotect-password',
      },
    ]),
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

export const confirmPasswordTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.ConfirmPasswordDialogTemplate ??
    'confirmPasswordDialogTemplate',
  title: sr('confirmPassword'),
  modal: true,
  content: [
    text(sr('reenterPasswordToProceed'), 'gc-confirm-password-context'),
    text(
      sr(
        'cautionIfYouLoseOrForgetThePasswordItCannotBeRecoveredItIsAdvisableToKeepAListOfPasswordsAndTheirCorrespondingWorkbookAndSheetNamesInASafePlaceAfterYouCreateAPasswordBeAwareOfAllTheFollowingInformation',
      ),
      'gc-confirm-password-caution',
    ),
    {
      type: 'TextEditor',
      bindingPath: 'password',
      className: 'gc-confirm-password',
    },
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

export const protectWorkbookTemplate: IDialogTemplate = {
  templateName: 'protectWorkbookDialog',
  title: sr('protectStructureAndWindows'),
  modal: true,
  content: [
    row([
      text(sr('password'), 'gc-dialog-label'),
      {
        type: 'TextEditor',
        bindingPath: 'password',
        className: 'gc-protect-password',
      },
    ]),
    check('structure', sr('protectWorkbookStructure')),
    check('windows', sr('protectWindows')),
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

export const commentTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.FormatCommentDialogTemplate ?? 'formatCommentDialogTemplate',
  title: sr('comment'),
  modal: true,
  content: [
    row([
      text(sr('author'), 'gc-dialog-label'),
      editor('author', 'gc-comment-author'),
    ]),
    { type: 'TextArea', bindingPath: 'text', className: 'gc-comment-text' },
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
