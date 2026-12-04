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

  function render(controlHeight: number, colorText: string, colorPrimary?: string): void {
    act(() => root.render(createElement(ConfigProvider, { theme: { token: { controlHeight, colorText, paddingSM: 19, ...(colorPrimary ? { colorPrimary } : {}) } } },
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

  it('updates border glyphs and layout tokens without resetting the corner and edge controls', () => {
    render(40, '#163250', '#176a42');
    selectTab('Border');
    const content = host.querySelector<HTMLElement>('.gc-format-flow');
    const corner = content?.querySelector<HTMLInputElement>('.gc-bd-corner-input');
    const outline = content?.querySelector<HTMLButtonElement>('button[aria-label="Outline"]');
    expect(corner?.value).toBe('0');
    expect(outline).not.toBeNull();
    expect(content?.style.getPropertyValue('--sjs-dialog-control-height')).toBe('40px');
    expect(outline?.querySelector('line')?.getAttribute('stroke')).toBe('#176a42');
    render(48, '#a07224', '#9a4421');
    expect(outline?.querySelector('line')?.getAttribute('stroke')).toBe('#9a4421');
    expect(content?.style.getPropertyValue('--sjs-dialog-control-height')).toBe('48px');
    expect(content?.querySelector('.gc-bd-corner-input')).toBe(corner);
    expect(corner?.value).toBe('0');
    expect(update).not.toHaveBeenCalled();
    act(() => outline?.click());
    expect(update).toHaveBeenLastCalledWith('border', expect.objectContaining({
      edges: expect.objectContaining({ top: { style: 1, color: '#000' }, left: { style: 1, color: '#000' } }),
    }));
  });

  it('propagates the consumer theme to the Fill palette portal while preserving workbook color tokens', () => {
    render(40, '#163250');
    selectTab('Fill');
    const combo = host.querySelector<HTMLElement>('[role=combobox][aria-label="Pattern Color:"]');
    expect(combo).not.toBeNull();
    act(() => combo?.click());
    const palette = document.querySelector<HTMLElement>('.gc-num-palette');
    expect(palette?.style.getPropertyValue('--sjs-dialog-control-height')).toBe('40px');
    const accent = palette?.querySelector<HTMLElement>('[role=option][aria-label="Accent 1"]');
    expect(accent).not.toBeNull();
    render(48, '#a07224');
    expect(palette?.style.getPropertyValue('--sjs-dialog-control-height')).toBe('48px');
    expect(palette?.style.getPropertyValue('--sjs-color-foreground')).toBe('#a07224');
    expect(update).not.toHaveBeenCalled();
    act(() => accent?.click());
    expect(update).toHaveBeenLastCalledWith('fill', expect.objectContaining({ patternColor: 'Accent 1' }));
  });

  it('keeps the staged gradient selection when the consumer changes tokens', () => {
    render(40, '#163250');
    selectTab('Fill');
    const effect = host.querySelector<HTMLButtonElement>('button[aria-label="Fill Effect..."]');
    expect(effect).not.toBeNull();
    act(() => effect?.click());
    const body = host.querySelector<HTMLElement>('.gc-fill-effect-body');
    const vertical = body?.querySelector<HTMLInputElement>('input[aria-label="Vertical"]');
    expect(vertical).not.toBeNull();
    expect(body?.style.getPropertyValue('--sjs-dialog-control-height')).toBe('40px');
    act(() => vertical?.click());
    render(48, '#a07224');
    expect(body?.style.getPropertyValue('--sjs-dialog-control-height')).toBe('48px');
    expect(vertical?.checked).toBe(true);
    expect(update).not.toHaveBeenCalled();
    const ok = Array.from(host.querySelectorAll<HTMLButtonElement>('[role=dialog] button')).find((button) => button.textContent === 'OK');
    expect(ok).toBeDefined();
    act(() => ok?.click());
    expect(update).toHaveBeenLastCalledWith('fill', expect.objectContaining({ gradientState: expect.objectContaining({ shading: 'Vertical' }) }));
  });
});
