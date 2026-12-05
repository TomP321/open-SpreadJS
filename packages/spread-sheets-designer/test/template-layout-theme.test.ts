// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';
import type { DialogState } from '../lib/designer-api.ts';
import { englishResources } from '../lib/resources.ts';
import { extraTemplates } from '../lib/dialogs/extra-templates.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe('consumer-themed template layout', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let designer: Designer;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    designer = Object.assign(Object.create(Designer.prototype), {
      resources: englishResources,
      invalidate: vi.fn(),
      closeDialog: vi.fn(),
    });
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  function render(entry: DialogState, consumerTheme: ThemeConfig): void {
    act(() =>
      root.render(
        createElement(
          ConfigProvider,
          { theme: consumerTheme },
          createElement(DialogHost, { designer, entry }),
        ),
      ),
    );
  }

  it('updates layout tokens without replacing the group or resetting its binding', () => {
    const template = extraTemplates.find(
      (item) => item.templateName === 'insertCellsDialogTemplate',
    )!;
    const entry: DialogState = {
      name: template.templateName,
      template,
      nonce: 0,
      data: { shift: 'right' },
    };
    render(entry, {
      token: {
        colorBorder: '#163779',
        borderRadius: 7,
        paddingSM: 13,
        fontSize: 16,
      },
    });
    const group = host.querySelector<HTMLFieldSetElement>('fieldset')!;
    const down = host.querySelector<HTMLInputElement>(
      'input[type=radio][value=down]',
    )!;
    expect(group.style.borderColor).toBe('rgb(22, 55, 121)');
    expect(group.style.borderRadius).toBe('7px');
    expect(group.style.padding).toBe('13px');
    expect(group.querySelector('legend')?.style.fontSize).toBe('16px');
    act(() => down.click());
    expect(entry.data.shift).toBe('down');

    render(entry, {
      algorithm: theme.darkAlgorithm,
      token: {
        colorBorder: '#b9d0ef',
        borderRadius: 11,
        paddingSM: 19,
        fontSize: 20,
      },
    });
    expect(host.querySelector('fieldset')).toBe(group);
    expect(group.style.borderColor).toBe('rgb(185, 208, 239)');
    expect(group.style.borderRadius).toBe('11px');
    expect(group.style.padding).toBe('19px');
    expect(group.querySelector('legend')?.style.fontSize).toBe('20px');
    expect(down.checked).toBe(true);
    expect(entry.data.shift).toBe('down');
  });

  it('gives generic rows and columns token gaps, bounded widths and a themed separator', () => {
    const entry: DialogState = {
      name: 'layoutTest',
      nonce: 0,
      data: {},
      template: {
        templateName: 'layoutTest',
        title: 'Layout',
        content: [
          {
            type: 'Container',
            children: [
              {
                type: 'ColumnSet',
                children: [
                  {
                    type: 'Column',
                    width: '48rem',
                    children: [{ type: 'TextBlock', text: 'A long label' }],
                  },
                  {
                    type: 'Column',
                    children: [{ type: 'TextEditor', bindingPath: 'value' }],
                  },
                ],
              },
              { type: 'LabelLine' },
            ],
          },
        ],
      },
    };
    render(entry, {
      token: { marginSM: 15, marginXS: 9, marginXXS: 5, fontSize: 18 },
    });
    const surface = host.querySelector<HTMLElement>(
      '.gc-dialog-token-surface',
    )!;
    const row = host.querySelector<HTMLElement>('.gc-dialog-column-set')!;
    const column = host.querySelector<HTMLElement>('.gc-dialog-column')!;
    const text = host.querySelector<HTMLElement>('.gc-dialog-text')!;
    const separator = host.querySelector<HTMLElement>('[role=separator]')!;
    expect(surface.style.getPropertyValue('--sjs-dialog-container-gap')).toBe(
      '9px',
    );
    expect(surface.style.getPropertyValue('--sjs-dialog-gap')).toBe('15px');
    expect(row.style.maxWidth).toBe('100%');
    expect(surface.style.getPropertyValue('--sjs-dialog-column-gap')).toBe(
      '5px',
    );
    expect(column.style.width).toBe('48rem');
    expect(column.style.maxWidth).toBe('100%');
    expect(text.style.fontSize).toBe('18px');
    expect(text.style.overflowWrap).toBe('anywhere');
    expect(separator.style.marginBlock).toBe('15px');
  });
});
