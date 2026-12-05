// @vitest-environment jsdom
import { ConfigProvider } from 'antd';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';
import type { DialogState } from '../lib/designer-api.ts';
import { englishResources } from '../lib/resources.ts';
import { extraTemplates } from '../lib/dialogs/extra-templates.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe('consumer-themed Hyperlink layout', () => {
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;
  let designer: Designer;
  let workbook: InstanceType<typeof GC.Spread.Sheets.Workbook>;
  let entry: DialogState;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.getSheet(0).name('Data Sheet');
    designer = Object.assign(Object.create(Designer.prototype), {
      getWorkbook: () => workbook,
      resources: englishResources,
      invalidate: vi.fn(),
      closeDialog: vi.fn(),
    });
    const template = extraTemplates.find(
      (item) => item.templateName === 'hyperlinkDialogTemplate',
    )!;
    entry = {
      name: template.templateName,
      template,
      nonce: 0,
      data: { text: 'Link', address: 'https://example.com' },
    };
  });
  afterEach(() => {
    act(() => root.unmount());
    workbook.destroy();
    host.remove();
  });

  function render(controlHeight: number): void {
    act(() =>
      root.render(
        createElement(
          ConfigProvider,
          { theme: { token: { controlHeight } } },
          createElement(DialogHost, { designer, entry }),
        ),
      ),
    );
  }

  it('keeps the populated fields and tab binding while controls follow consumer dimensions', () => {
    render(40);
    const surface = host.querySelector<HTMLElement>(
      '.gc-dialog-token-surface',
    )!;
    const color = host.querySelector<HTMLElement>('.gc-hyperlink-color > div')!;
    const text = host.querySelector<HTMLInputElement>('.gc-hyperlink-text')!;
    expect(surface.style.getPropertyValue('--sjs-dialog-control-height')).toBe(
      '40px',
    );
    expect(color.style.width).toBe('120px');
    expect(text.value).toBe('Link');
    act(() =>
      [...host.querySelectorAll<HTMLButtonElement>('[role=tab]')]
        .find((tab) => tab.textContent === 'This Document')!
        .click(),
    );
    const sheetOption = host.querySelector<HTMLElement>(
      '[role=option][aria-label="Data Sheet"]',
    )!;
    act(() => sheetOption.click());
    expect(entry.data.reference).toBe("'Data Sheet'!A1");
    render(48);
    expect(host.querySelector('.gc-hyperlink-text')).toBe(text);
    expect(surface.style.getPropertyValue('--sjs-dialog-control-height')).toBe(
      '48px',
    );
    expect(color.style.width).toBe('144px');
    expect(
      host.querySelector<HTMLInputElement>('.gc-hyperlink-reference')?.value,
    ).toBe("'Data Sheet'!A1");
    expect(entry.data.address).toBe('https://example.com');
  });
});
