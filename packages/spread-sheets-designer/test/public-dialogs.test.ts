// @vitest-environment jsdom
import { act } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vitest';
import {
  Designer,
  TemplateNames,
  registerTemplate,
  getTemplate,
  showDialog,
  closeDialog,
  showMessageBox,
  MessageBoxButtons,
  MessageBoxIcon,
  MessageBoxResult,
  type IDialogTemplate,
  type IComponentBaseOption,
  type IBindingComponentBaseOption,
  type IComponentRenderType,
  type IComponentDialogButtonOption,
  type ITemplateConfig,
} from '../lib/main.ts';
import { stubCanvas2d } from './canvas-stub.ts';
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const templateName = 'publicDraftDialog';
const metadata: IComponentBaseOption = { className: 'draft-name' };
const binding: IBindingComponentBaseOption = {
  ...metadata,
  bindingPath: 'name',
};
const editor: IComponentRenderType = {
  ...binding,
  type: 'TextEditor',
  placeholder: 'Name',
};
const submit: IComponentDialogButtonOption = {
  text: 'Apply',
  buttonType: 'Ok',
};
const template: IDialogTemplate = {
  templateName,
  title: 'Edit name',
  content: [editor],
  buttons: [submit],
};
describe('public dialog entry points', () => {
  let host: HTMLDivElement;
  let designer: Designer;

  beforeEach(async () => {
    stubCanvas2d();
    host = document.createElement('div');
    document.body.append(host);
    await act(async () => {
      designer = new Designer(host);
      await designer.waitForDefaultTemplateLoaded();
    });
  });

  afterEach(async () => {
    await act(async () => designer.destroy());
    host.remove();
  });

  it('registers a template and retrieves an independent editable copy', () => {
    registerTemplate(templateName, template);
    const copy = getTemplate(templateName)!;
    expect(copy).toEqual(template);
    copy.content[0]!.bindingPath = 'other';
    expect(getTemplate(templateName)?.content[0]?.bindingPath).toBe('name');
    expect(getTemplate('no-such-public-template')).toBeNull();
    expect(
      getTemplate(TemplateNames.FormatDialogTemplate)?.content.length,
    ).toBeGreaterThan(0);
  });

  it('opens a custom editor and submits its draft only when valid', () => {
    registerTemplate(templateName, template);
    const initial = { name: 'Ada' };
    const success = vi.fn((data: Record<string, unknown>) =>
      designer.getWorkbook().getActiveSheet().setValue(0, 0, String(data.name)),
    );
    let allowSubmit = false;
    act(() =>
      showDialog(templateName, initial, success, undefined, () => allowSubmit),
    );
    const input = document.querySelector<HTMLInputElement>(
      'input[aria-label="Name"]',
    )!;
    expect(input.value).toBe('Ada');
    expect(input.classList.contains('draft-name')).toBe(true);
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(input, 'Grace');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => closeDialog(templateName, true));
    expect(success).not.toHaveBeenCalled();
    expect(designer.dialog?.data.name).toBe('Grace');
    allowSubmit = true;
    act(() => closeDialog(templateName, true));
    expect(success).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Grace' }),
    );
    expect(designer.getWorkbook().getActiveSheet().getValue(0, 0)).toBe(
      'Grace',
    );
    expect(initial.name).toBe('Ada');
    expect(designer.dialog).toBeNull();
  });

  it('reports unknown templates and cancellation through the error callback', () => {
    const error = vi.fn();
    const success = vi.fn();
    act(() => showDialog('no-such-public-template', {}, success, error));
    expect(error).toHaveBeenCalledWith(
      new Error('Template not found: no-such-public-template'),
    );
    registerTemplate(templateName, template);
    act(() => showDialog(templateName, {}, success, error));
    act(() => closeDialog(templateName, false));
    expect(error).toHaveBeenCalledWith(new Error('Cancelled'));
    expect(success).not.toHaveBeenCalled();
  });

  it('uses enum values to configure a message box and distinguish No from Cancel', () => {
    const success = vi.fn();
    const error = vi.fn();
    const open = () =>
      showMessageBox(
        'Save changes?',
        'Confirm',
        MessageBoxIcon.warning,
        success,
        error,
        MessageBoxButtons.yesNoCancel,
      );
    act(open);
    expect(designer.messageBox).toMatchObject({
      icon: MessageBoxIcon.warning,
      buttons: MessageBoxButtons.yesNoCancel,
    });
    act(() => designer.closeMessageBox(MessageBoxResult.no));
    expect(success).toHaveBeenCalledExactlyOnceWith(MessageBoxResult.no);
    act(open);
    act(() => designer.closeMessageBox(MessageBoxResult.cancel));
    expect(error).toHaveBeenCalledOnce();
    expect(success).toHaveBeenCalledOnce();
  });
});

it('exposes the type-only template reference shape', () => {
  expectTypeOf<ITemplateConfig>().toEqualTypeOf<{
    name: string;
    data?: string | object;
    thumbnail?: string;
  }>();
});
