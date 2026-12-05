// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import {
  GoToBody,
  GoToSpecialBody,
  SeriesBody,
} from '../lib/dialogs/GoToDialogs.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const light: ThemeConfig = {
  token: { controlHeight: 32, paddingLG: 24, colorBorder: '#345678' },
};
const dark: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    controlHeight: 48,
    paddingLG: 36,
    colorBorder: '#aabbee',
  },
};
let host: HTMLElement;
let root: Root;
let consumerTheme: ThemeConfig;
const designer: Designer = Object.create(Designer.prototype);

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  consumerTheme = light;
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

function render(body: ReactNode): void {
  root.render(createElement(ConfigProvider, { theme: consumerTheme }, body));
}
function control<T extends HTMLElement>(selector: string): T {
  const element = host.querySelector<T>(selector);
  if (!element) throw new Error('Missing control: ' + selector);
  return element;
}

describe('consumer-themed Go To and Series dialogs', () => {
  it('resizes the names list without losing the reference field or selection', () => {
    const data = { names: ['Budget', 'Totals'], reference: 'Budget' };
    const update = vi.fn();
    const draw = () =>
      render(createElement(GoToBody, { designer, data, update }));
    act(draw);
    const option = control<HTMLElement>('[role=option]');
    const field = control<HTMLInputElement>('input[aria-label="Reference:"]');
    expect(option.style.minHeight).toBe('32px');
    act(() => option.click());
    act(() => field.focus());
    update.mockClear();
    consumerTheme = dark;
    act(draw);
    expect(option.style.minHeight).toBe('48px');
    expect(option.getAttribute('aria-selected')).toBe('true');
    expect(control('input[aria-label="Reference:"]')).toBe(field);
    expect(field.value).toBe('Budget');
    expect(document.activeElement).toBe(field);
    expect(update).not.toHaveBeenCalled();
  });

  it('themes the special selection group and filter indentation, preserving disabled choices', () => {
    const data = { option: 'constants', numbers: false };
    const update = vi.fn();
    const draw = () =>
      render(createElement(GoToSpecialBody, { designer, data, update }));
    act(draw);
    const group = control<HTMLElement>('fieldset');
    const filters = control<HTMLElement>('.gc-goto-filters');
    const checkbox = control<HTMLInputElement>('input[aria-label="Numbers"]');
    const radio = control<HTMLInputElement>('input[aria-label="Constants"]');
    expect(group.style.borderColor).toBe('rgb(52, 86, 120)');
    expect(filters.style.marginInlineStart).toBe('24px');
    act(() => radio.focus());
    consumerTheme = dark;
    act(draw);
    expect(group.style.borderColor).toBe('rgb(170, 187, 238)');
    expect(filters.style.marginInlineStart).toBe('36px');
    expect(control('input[aria-label="Constants"]')).toBe(radio);
    expect(document.activeElement).toBe(radio);
    expect(radio.checked).toBe(true);
    expect(checkbox.checked).toBe(false);
    expect(
      control<HTMLInputElement>('input[aria-label="Direct only"]').disabled,
    ).toBe(true);
    expect(update).not.toHaveBeenCalled();
  });

  it('themes the Series groups and adapts field widths without changing numeric draft text', () => {
    const data = { type: 'growth', step: '2.5', stop: '100', unit: 'month' };
    const update = vi.fn();
    const draw = () =>
      render(createElement(SeriesBody, { designer, data, update }));
    act(draw);
    const group = control<HTMLElement>('.gc-series-type');
    const step = control<HTMLInputElement>('input[aria-label="Step Value"]');
    const fieldRow = step.parentElement!;
    expect(group.style.borderColor).toBe('rgb(52, 86, 120)');
    expect(fieldRow.style.flexBasis).toBe('128px');
    act(() => step.focus());
    consumerTheme = dark;
    act(draw);
    expect(group.style.borderColor).toBe('rgb(170, 187, 238)');
    expect(fieldRow.style.flexBasis).toBe('192px');
    expect(control('input[aria-label="Step Value"]')).toBe(step);
    expect(document.activeElement).toBe(step);
    expect(step.value).toBe('2.5');
    expect(
      control<HTMLInputElement>('input[aria-label="Stop Value"]').value,
    ).toBe('100');
    expect(
      control<HTMLInputElement>('input[aria-label="Growth"]').checked,
    ).toBe(true);
    expect(
      control<HTMLInputElement>('input[aria-label="Month"]').disabled,
    ).toBe(true);
    expect(update).not.toHaveBeenCalled();
  });
});
