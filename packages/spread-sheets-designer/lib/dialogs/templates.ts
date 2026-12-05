import type { DesignerApi as Designer } from '../designer-api.ts';
import type { IDialogTemplate } from '../types.ts';
import { registerTemplate, getTemplate } from '../designer-registry.ts';
import { TemplateNames } from '../names-generated.ts';
import type { FindReplaceController } from '../find.ts';
import {
  buttonCtx,
  type DialogButtonContext,
  editor,
  row,
  text,
} from './template-helpers.ts';
import { extraTemplates } from './extra-templates.ts';
import { pivotTemplates } from './pivot-templates.ts';
import {
  FORMAT_CELLS_TEMPLATE,
  formatTemplate,
} from './format-cell-template.ts';
export { FORMAT_CELLS_TEMPLATE } from './format-cell-template.ts';

export const FIND_REPLACE_TEMPLATE =
  TemplateNames.FindDialogTemplate ?? 'findDialogTemplate';

/** Search options of the Find/Replace dialog: the same mutable record the renderer writes (the option type is private to find.ts). */
type FindDialogArgs = Parameters<FindReplaceController['findNext']>[0];
// The live find dialog draft carries the controller arguments behind the generic DialogData type.
const findArgs = (ctx: DialogButtonContext): FindDialogArgs =>
  ctx.data as FindDialogArgs;

const findTemplate: IDialogTemplate = {
  templateName: FIND_REPLACE_TEMPLATE,
  title: '${res.findDialog.title}',
  // TASK 148 (trial DOM + real grid click with the dialog open): the trial's Find and Replace
  // window is modeless — no overlay, the grid keeps working — so Esc/Enter only act while focus
  // is inside it (measured: with focus on the body, Escape does NOT close it).
  modal: false,
  content: [
    {
      type: 'TabControl',
      className: 'gc-find-tabs',
      items: [
        {
          key: 'find',
          text: '${res.findDialog.findTitle}',
          children: [
            {
              type: 'Container',
              children: [
                row([
                  text('${res.findDialog.findwhat}', 'gc-dialog-label'),
                  editor('searchText', 'gc-find-input'),
                ]),
                { type: 'FindOptionsRow' },
                { type: 'FindOptions' },
              ],
            },
          ],
        },
        {
          key: 'replace',
          text: '${res.findDialog.replaceTitle}',
          children: [
            {
              type: 'Container',
              children: [
                row([
                  text('${res.findDialog.findwhat}', 'gc-dialog-label'),
                  editor('searchText', 'gc-find-input'),
                ]),
                row([
                  text('${res.findDialog.replaceWith}', 'gc-dialog-label'),
                  editor('replaceText', 'gc-find-input'),
                ]),
                { type: 'FindOptionsRow' },
                { type: 'FindOptions' },
              ],
            },
          ],
        },
      ],
    },
    { type: 'FindResultsSection' },
  ],
  buttons: [
    /* TASK 160 (live trial probe): on the Replace tab the trial GREYS OUT Replace All and
     * Replace while `Find what` is empty (Find All / Find Next stay enabled). */
    {
      text: '${res.findDialog.replaceAll}',
      className: 'gc-find-button',
      visibleWhen: 'replace',
      disabledWhen: (data) => !String(data.searchText ?? '').trim(),
      click: (context) =>
        buttonCtx(context).designer.findController.replaceAll(
          findArgs(buttonCtx(context)),
        ),
    },
    {
      text: '${res.findDialog.replaceNext}',
      className: 'gc-find-button',
      visibleWhen: 'replace',
      disabledWhen: (data) => !String(data.searchText ?? '').trim(),
      click: (context) =>
        buttonCtx(context).designer.findController.replaceNext(
          findArgs(buttonCtx(context)),
        ),
    },
    {
      text: '${res.findDialog.findall}',
      className: 'gc-find-button',
      click: (context) =>
        buttonCtx(context).designer.findController.findAll(
          findArgs(buttonCtx(context)),
        ),
    },
    {
      text: '${res.findDialog.findnext}',
      className: 'gc-find-button',
      primaryWhenTab: ['find', 'replace'],
      click: (context) =>
        buttonCtx(context).designer.findController.findNext(
          findArgs(buttonCtx(context)),
        ),
    },
    { text: '${res.close}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

let registered = false;

export function registerBuiltinTemplates(_designer: Designer): void {
  if (registered) return;
  registered = true;
  if (!getTemplate(FORMAT_CELLS_TEMPLATE))
    registerTemplate(FORMAT_CELLS_TEMPLATE, formatTemplate);
  if (!getTemplate(FIND_REPLACE_TEMPLATE))
    registerTemplate(FIND_REPLACE_TEMPLATE, findTemplate);
  for (const template of extraTemplates)
    if (!getTemplate(template.templateName!))
      registerTemplate(template.templateName!, template);
  for (const template of pivotTemplates)
    if (!getTemplate(template.templateName!))
      registerTemplate(template.templateName!, template);
}

export const findTemplateName = FIND_REPLACE_TEMPLATE;
