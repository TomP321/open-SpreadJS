import type { IDialogTemplate } from '../types.ts';
import { TemplateNames } from '../names-generated.ts';
import { row, text } from './template-helpers.ts';
import { sr } from './template-resource.ts';

/**
 * Insert Function: search box, the two galleries and the signature/description
 * line. Structure follows the trial's dialog (`Designer.getTemplate` shows a
 * FlexContainer with a search editor, a `Function Category:` / `Function List:`
 * column set and a description column).
 */
export const insertFunctionTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.InsertFunctionDialogTemplate ??
    'insertFunctionDialogTemplate',
  title: sr('insertFunction'),
  modal: true,
  content: [
    { type: 'InsertFunctionEditor', className: 'gc-insertFunction-dialog' },
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/**
 * Function Arguments — the trial calls this dialog's template
 * `moreFunctionDialogTemplate`: function name, one row per argument, the
 * description and the `Formula = NAME(...)` preview.
 */
export const functionArgumentsTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.MoreFunctionDialogTemplate ?? 'moreFunctionDialogTemplate',
  title: sr('functionArguments'),
  modal: true,
  content: [{ type: 'FunctionArgumentsEditor' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/** Name Manager: toolbar, filter combo and the names grid; only a Close button. */
export const nameManagerTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.NameManagerDialogTemplate ?? 'nameManagerDialogTemplate',
  title: sr('nameManager'),
  modal: true,
  resizable: true,
  content: [{ type: 'NameManager' }],
  buttons: [
    { text: '${res.close}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

// TASK 159 (w10 probe, both sides): the Edit Name dialog's refer-to field keeps the accessibility name
// "New Name - Refer to:" on the trial (title "Edit Name", label of the field unchanged).
export const newNameTemplate: IDialogTemplate = {
  templateName: TemplateNames.NewNameTemplate ?? 'newNameTemplate',
  title: sr('newName'),
  modal: true,
  content: [
    row([
      text(sr('name2'), 'gc-dialog-label'),
      {
        type: 'TextEditor',
        bindingPath: 'name',
        placeholder: sr('name2'),
        className: 'gc-name-editor',
      },
    ]),
    row([
      text(sr('scope2'), 'gc-dialog-label'),
      {
        type: 'ComboBox',
        bindingPath: 'scope',
        itemsPath: 'scopes',
        ariaLabel: sr('scope2'),
        className: 'gc-name-scope',
      },
    ]),
    row([
      text(sr('referTo'), 'gc-dialog-label'),
      {
        type: 'RangePickerEditor',
        bindingPath: 'refersTo',
        className: 'gc-name-refers',
        placeholder: '${res.dialogs.newName} - ${res.dialogs.referToSuffix}',
      },
    ]),

    row([
      text(sr('comment2'), 'gc-dialog-label'),
      {
        type: 'TextArea',
        bindingPath: 'comment',
        placeholder: sr('comment2'),
        className: 'gc-name-comment',
      },
    ]),
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
