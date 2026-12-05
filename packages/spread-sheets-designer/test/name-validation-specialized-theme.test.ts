// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';
import {
  cellTypeSettingTemplates,
  extraTemplates,
} from '../lib/dialogs/extra-templates.ts';
import type { DialogState } from '../lib/designer-api.ts';
import { englishResources } from '../lib/resources.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const light: ThemeConfig = {
  token: { controlHeight: 32, colorBorder: '#345678', paddingSM: 12 },
};
const dark: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: { controlHeight: 48, colorBorder: '#aabbee', paddingSM: 20 },
};

describe('consumer-themed name, validation and specialized field layouts', () => {
  let host: HTMLDivElement;
  let root: Root;
  let designer: Designer;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    designer = Object.assign(Object.create(Designer.prototype), {
      resources: englishResources,
      closeDialog: vi.fn(),
      invalidate: vi.fn(),
    });
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  function entry(name: string, data: DialogState['data']): DialogState {
    const template = [...extraTemplates, ...cellTypeSettingTemplates].find(
      (template) => template.templateName === name,
    );
    if (!template) throw new Error('Missing template: ' + name);
    return { name, template, data, nonce: 0 };
  }
  function render(dialog: DialogState, consumerTheme: ThemeConfig): void {
    act(() =>
      root.render(
        createElement(
          ConfigProvider,
          { theme: consumerTheme },
          createElement(DialogHost, { designer, entry: dialog }),
        ),
      ),
    );
  }
  function control<T extends HTMLElement = HTMLElement>(selector: string): T {
    const element = host.querySelector<T>(selector);
    if (!element) throw new Error('Missing control: ' + selector);
    return element;
  }

  it('keeps the Edit Name fields and focus as the shell layout tokens change', () => {
    const dialog = entry('newNameTemplate', {
      name: 'Budget',
      scope: 'Workbook',
      scopes: [{ text: 'Workbook', value: 'Workbook' }],
      refersTo: '=A1',
      comment: 'Notes',
      dialogTitle: 'Edit Name',
    });
    render(dialog, light);
    const surface = control('.gc-dialog-token-surface');
    const field = control<HTMLInputElement>('input.gc-name-refers');
    const comment = control<HTMLTextAreaElement>('textarea.gc-name-comment');
    expect(surface.style.getPropertyValue('--sjs-dialog-control-height')).toBe(
      '32px',
    );
    expect(surface.style.getPropertyValue('--sjs-dialog-padding')).toBe('12px');
    act(() => field.focus());
    render(dialog, dark);
    expect(surface.style.getPropertyValue('--sjs-dialog-control-height')).toBe(
      '48px',
    );
    expect(surface.style.getPropertyValue('--sjs-dialog-padding')).toBe('20px');
    expect(control('input.gc-name-refers')).toBe(field);
    expect(document.activeElement).toBe(field);
    expect(field.value).toBe('=A1');
    expect(field.getAttribute('aria-label')).toBe('New Name - Refer to:');
    expect(comment.value).toBe('Notes');
  });

  it('updates the validation group border and padding without losing formula bounds', () => {
    const dialog = entry('dataValidationDialogTemplate', {
      validationType: 'Whole number',
      operator: 6,
      source: '1',
      formula2: '9',
      ignoreBlank: true,
    });
    render(dialog, light);
    const group = control('fieldset.gc-validation-criteria');
    const field = control<HTMLInputElement>('.gc-dv-range-field input');
    expect(group.style.borderColor).toBe('rgb(52, 86, 120)');
    expect(group.style.padding).toBe('12px');
    act(() => field.focus());
    render(dialog, dark);
    expect(group.style.borderColor).toBe('rgb(170, 187, 238)');
    expect(group.style.padding).toBe('20px');
    expect(control('.gc-dv-range-field input')).toBe(field);
    expect(document.activeElement).toBe(field);
    expect(field.value).toBe('1');
    expect(dialog.data.formula2).toBe('9');
    expect(
      control<HTMLInputElement>('input[aria-label="Ignore Blank"]').checked,
    ).toBe(true);
  });

  it('resizes formula sparkline rows from tokens and preserves raw Excel arguments', () => {
    const dialog = entry('formulaSparklineDialogTemplate', {
      sparklineFunction: 'HBARSPARKLINE',
      fields: { value: '=A1', colorScheme: '"red"' },
      locationRange: 'B1',
    });
    render(dialog, light);
    const field = control<HTMLInputElement>('#gc-spark-value');
    const editor = field.parentElement!;
    expect(editor.style.flexBasis).toBe('192px');
    expect(control('.gc-dialog-token-surface').style.width).toBe('');
    act(() => field.focus());
    render(dialog, dark);
    expect(editor.style.flexBasis).toBe('288px');
    expect(control('#gc-spark-value')).toBe(field);
    expect(document.activeElement).toBe(field);
    expect(field.value).toBe('=A1');
    expect(control<HTMLInputElement>('#gc-spark-location').value).toBe('B1');
  });

  it('resizes cell type fields without changing the typed caption or selection', () => {
    const dialog = entry('buttonCellTypeDialogTemplate', {
      caption: 'Run',
      disabled: true,
    });
    render(dialog, light);
    const field = control<HTMLInputElement>('#gc-celltype-caption');
    expect(field.style.flexBasis).toBe('192px');
    act(() => field.focus());
    render(dialog, dark);
    expect(field.style.flexBasis).toBe('288px');
    expect(control('#gc-celltype-caption')).toBe(field);
    expect(document.activeElement).toBe(field);
    expect(field.value).toBe('Run');
    expect(control<HTMLInputElement>('#gc-celltype-disabled').checked).toBe(
      true,
    );
  });
});
