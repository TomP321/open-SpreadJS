import { type FC } from 'react';
import type { DesignerApi as Designer, DialogState } from '../designer-api.ts';
import { resolveText } from '../resolve.ts';
import { FORMAT_CELLS_TEMPLATE } from './templates.ts';
import { frameKeyFor } from './dialog-frame-key.ts';
import { FormatDialogContent } from './FormatDialog.tsx';
import { DialogFooter } from './DialogFooter.tsx';
import { SheetDialogFrame } from './SheetDialogFrame.tsx';
import { StandardDialogFrame } from './StandardDialogFrame.tsx';
import { ModelessDialogFrame } from './ModelessDialogFrame.tsx';
import { prepareDialogTabStops } from './focus-dialog-body.ts';
import { useDialogKeyboard } from './useDialogKeyboard.ts';
import { useDialogData } from './useDialogData.ts';
import { TemplateRenderContext } from './template-render-context.ts';
import { ComponentRenderer } from './ComponentRenderer.tsx';
import { dialogOptionKeyboard } from './dialog-option-keyboard.ts';
import { useDialogHeaderDrag } from './useDialogHeaderDrag.ts';

interface DialogHostProps {
  designer: Designer;
  entry?: DialogState;
}

export const DialogHost: FC<DialogHostProps> = ({ designer, entry }) => {
  const dialog = entry ?? designer.dialog!;
  const template = dialog.template;
  const { data, update, rerender, publishData } = useDialogData(
    designer,
    dialog,
  );
  const { dialogRef, bindDialog } = useDialogKeyboard(designer, dialog.name);
  const onDialogKeyDown = dialogOptionKeyboard();
  const ctx = { designer, data, update, rerender };
  const allButtons = template.buttons ?? [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ];
  // `visibleWhen`/`primaryWhenTab` make the footer follow the dialog's active tab (Find and Replace).
  // TASK 148 (real-event DOM probe on the trial): tab-gated footer buttons STAY MOUNTED and are
  // `display: none` while their tab is inactive (the trial's Find tab footer contains 0x0
  // "Replace All"/"Replace" buttons before "Find All") — removing them changed the DOM.
  const activeTab = data.activeTab == null ? undefined : String(data.activeTab);
  // The quick conditional rule dialogs size their frame by rule kind (the reference sizes each differently).
  const frameKey = frameKeyFor(dialog.name, data, activeTab);
  const buttons = allButtons;
  /* TASK 146: the footer action, shared by the designer buttons and the sheet-dialog span buttons. */
  const footerClick = (button: (typeof buttons)[number]): void => {
    let close = button.closeAfterClick !== false;
    try {
      const result = button.click?.({ ...ctx, button });
      if (result === false) close = false;
    } catch (error) {
      console.error(error);
    }
    if (button.buttonType === 'Ok') designer.closeDialog(dialog.name, true);
    else if (button.buttonType === 'Cancel')
      designer.closeDialog(dialog.name, false);
    else if (close) designer.invalidate();
  };
  // TASK 148 (trial DOM structure, measured on the trial): for a MODAL dialog the overlay is a
  // SIBLING rendered before the dialog (both position:fixed, z-index 2000 — the later dialog
  // stacks above); for the MODELESS Find/Replace (`modal: false`) the trial mounts NO overlay at
  // all. Sheet-chrome dialogs (Paste Special) keep the nested overlay that centres them.
  // The trial does NOT close dialogs on outside clicks — the overlay just blocks them; the old
  // close-on-outside-mouseDown was our own invention and stays removed.
  const { onHeaderPointerDown, onHeaderPointerMove, onHeaderPointerUp } =
    useDialogHeaderDrag(template, dialogRef);
  const title = String(
    data.dialogTitle ??
      resolveText(template.title ?? dialog.name, designer.resources) ??
      dialog.name,
  );
  const content = (
    <div
      className="gc-dialog-content"
      ref={(element) => {
        if (!element) return;
        publishData();
        prepareDialogTabStops(
          element.closest<HTMLDivElement>('[role="dialog"]'),
        );
      }}
    >
      {dialog.name === FORMAT_CELLS_TEMPLATE ? (
        <FormatDialogContent designer={designer} data={data} update={update} />
      ) : (
        <TemplateRenderContext.Provider value={ctx}>
          {template.content.map((component, index) => (
            <ComponentRenderer key={index} component={component} />
          ))}
        </TemplateRenderContext.Provider>
      )}
    </div>
  );
  if (template.chrome === 'sheet') {
    return (
      <SheetDialogFrame
        title={title}
        name={dialog.name}
        resources={designer.resources}
        dialogRef={dialogRef}
        onDialogRoot={bindDialog}
        onKeyDown={onDialogKeyDown}
        onCancel={() => designer.closeDialog(dialog.name, false)}
        buttons={template.hideFooter ? [] : buttons}
        onButtonClick={footerClick}
      >
        {content}
      </SheetDialogFrame>
    );
  }
  const footer = !template.hideFooter && (
    <DialogFooter
      buttons={buttons}
      data={data}
      resources={designer.resources}
      activeTab={activeTab}
      onClick={footerClick}
    />
  );
  if (template.modal !== false) {
    return (
      <StandardDialogFrame
        title={title}
        name={dialog.name}
        activeTab={frameKey}
        closeLabel={resolveText('${res.close}', designer.resources) || 'Close'}
        dialogRef={dialogRef}
        onDialogRoot={bindDialog}
        onKeyDown={onDialogKeyDown}
        onCancel={() => designer.closeDialog(dialog.name, false)}
        onPointerDown={onHeaderPointerDown}
        onPointerMove={onHeaderPointerMove}
        onPointerUp={onHeaderPointerUp}
        footer={footer}
      >
        {content}
      </StandardDialogFrame>
    );
  }
  return (
    <ModelessDialogFrame
      title={title}
      name={dialog.name}
      activeTab={activeTab}
      closeLabel={resolveText('${res.close}', designer.resources) || 'Close'}
      dialogRef={dialogRef}
      onDialogRoot={bindDialog}
      onKeyDown={onDialogKeyDown}
      onCancel={() => designer.closeDialog(dialog.name, false)}
      onPointerDown={onHeaderPointerDown}
      onPointerMove={onHeaderPointerMove}
      onPointerUp={onHeaderPointerUp}
      footer={footer}
    >
      {content}
    </ModelessDialogFrame>
  );
};

export { TabColorEditor } from './TabColorEditor.tsx';
export { ValidationCriteria } from './ValidationCriteria.tsx';
