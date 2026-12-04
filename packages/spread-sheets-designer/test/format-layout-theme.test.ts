// @vitest-environment jsdom
import { ConfigProvider } from 'antd';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import { FormatDialogContent } from '../lib/dialogs/FormatDialog.tsx';
import { englishResources } from '../lib/resources.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe('Format Cells content-driven themed tabs', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let designer: Designer;
  const update = vi.fn();
  const data = { category: 'Number', decimals: 3, sampleValue: 12, indent: 4, fontSize: '18', locked: false };

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    designer = Object.assign(Object.create(Designer.prototype), {
      gc: GC, resources: englishResources, getWorkbook: () => null,
    });
    update.mockClear();
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  function render(controlHeight: number, colorText: string): void {
    act(() => root.render(createElement(ConfigProvider, { theme: { token: { controlHeight, colorText, paddingSM: 19 } } },
      createElement(FormatDialogContent, { designer, data, update }))));
  }

  function selectTab(name: string): void {
    const tab = Array.from(host.querySelectorAll<HTMLElement>('[role=tab]')).find((node) => node.textContent === name);
    expect(tab).toBeDefined();
    act(() => tab?.click());
  }

  it.each([
    { tab: 'Number', field: 'input[aria-label="Decimal places:"]', value: '3' },
    { tab: 'Alignment', field: 'input[aria-label="Indent:"]', value: '4' },
    { tab: 'Font', field: 'input[aria-label="Size:"]', value: '18' },
    { tab: 'Protection', field: 'input[type=checkbox]', value: 'on' },
  ])('keeps $tab controls and data when consumer tokens change', ({ tab, field, value }) => {
    render(40, '#163250');
    selectTab(tab);
    const content = host.querySelector<HTMLElement>('.gc-format-flow');
    const editor = content?.querySelector<HTMLInputElement>(field);
    expect(editor?.value).toBe(value);
    expect(content?.style.getPropertyValue('--sjs-dialog-control-height')).toBe('40px');
    expect(content?.style.getPropertyValue('--sjs-dialog-padding')).toBe('19px');
    expect(content?.style.getPropertyValue('--sjs-color-foreground')).toBe('#163250');
    render(48, '#a07224');
    expect(content?.querySelector(field)).toBe(editor);
    expect(editor?.value).toBe(value);
    expect(content?.style.getPropertyValue('--sjs-dialog-control-height')).toBe('48px');
    expect(content?.style.getPropertyValue('--sjs-color-foreground')).toBe('#a07224');
    expect(update).not.toHaveBeenCalled();
    if (tab === 'Protection') {
      expect(editor?.checked).toBe(false);
      act(() => editor?.click());
      expect(update).toHaveBeenLastCalledWith('locked', true);
    }
    if (tab === 'Number') expect(content?.querySelector('.gc-num-sample-text')?.textContent).toContain('12.000');
  });
});
