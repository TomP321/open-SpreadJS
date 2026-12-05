// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';
import { extraTemplates } from '../lib/dialogs/extra-templates.ts';
import { compactTemplateWidths } from '../lib/dialogs/compact-template-widths.ts';
import type { DialogState } from '../lib/designer-api.ts';
import { englishResources } from '../lib/resources.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const light: ThemeConfig = { token: { controlHeight: 32, marginSM: 12 } };
const dark: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: { controlHeight: 48, marginSM: 20 },
};

describe('consumer-themed contextual templates', () => {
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
    const template = extraTemplates.find((item) => item.templateName === name);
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

  it.each([
    ['cellTagDialogTemplate', 'tag', 'Tag', 'textarea'],
    ['defaultValueDialogTemplate', 'value', 'Value', 'input.gc-template-input'],
    ['richTextDialogTemplate', 'content', 'Rich text', 'textarea'],
    ['transformCellsDialogTemplate', 'formula', 'UPPER(x)', 'textarea'],
    ['headerCellsDialogTemplate', 'rowvalue', 'Heading', '.gc-header-value'],
    ['outlineColumnDialogTemplate', 'maxLevel', 4, 'input.gc-outline-maxlevel'],
    [
      'cellTemplateDialogTemplate',
      'name',
      'Template',
      'input.gc-template-input',
    ],
    ['newCellStyleDialogTemplate', 'name', 'Style', 'input.gc-template-input'],
    [
      'shapeHyperlinkDialogTemplate',
      'url',
      'https://example.org',
      '.gc-shape-link-url',
    ],
    ['renameSheetDialog', 'name', 'Budget', 'input.gc-template-input'],
    ['sheetTagDialog', 'tag', 'Sheet tag', 'textarea'],
  ] as const)(
    '%s adapts to the provider without losing the draft or focus',
    (name, binding, value, selector) => {
      const width = compactTemplateWidths.get(name)!; // width factor of the template, in control heights
      const dialog = entry(name, { [binding]: value });
      render(dialog, light);
      const surface = control('.gc-dialog-compact-flow');
      const field = control<HTMLInputElement | HTMLTextAreaElement>(selector);
      expect(surface.style.width).toBe(`${32 * width}px`);
      expect(surface.style.height).toBe('auto');
      expect(surface.style.maxHeight).toBe('60vh');
      act(() => field.focus());
      render(dialog, dark);
      expect(surface.style.width).toBe(`${48 * width}px`);
      expect(surface.style.getPropertyValue('--sjs-dialog-gap')).toBe('20px');
      expect(control(selector)).toBe(field);
      expect(document.activeElement).toBe(field);
      expect(field.value).toBe(String(value));
      expect(dialog.data[binding]).toBe(value);
    },
  );

  it.each(['group', 'ungroup'])(
    '%s retains its radio binding after a provider change',
    (name) => {
      const dialog = entry(name, { axis: 'rows' });
      render(dialog, light);
      const radio = control<HTMLInputElement>('input[value="columns"]');
      act(() => radio.click());
      render(dialog, dark);
      expect(control('.gc-dialog-compact-flow').style.width).toBe(
        `${48 * compactTemplateWidths.get(name)!}px`,
      );
      expect(radio.checked).toBe(true);
      expect(dialog.data.axis).toBe('columns');
    },
  );

  it.each([
    ['moveOrCopySheetDialog', { names: ['A', 'B'], before: 'B', copy: false }],
    ['unhideSheetTemplate', { names: ['A', 'B'], selected: ['B'] }],
  ] as const)('%s keeps the selected option and list focus', (name, data) => {
    const dialog = entry(name, { ...data });
    render(dialog, light);
    const selected = control('[role=option][aria-selected=true]');
    act(() => selected.focus());
    render(dialog, dark);
    expect(control('.gc-dialog-compact-flow').style.width).toBe(
      `${48 * compactTemplateWidths.get(name)!}px`,
    );
    expect(control('[role=option][aria-selected=true]')).toBe(selected);
    expect(selected.textContent).toBe('B');
    expect(document.activeElement).toBe(selected);
  });
});
