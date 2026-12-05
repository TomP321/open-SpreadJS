// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import {
  NewFormattingRuleBody,
  RuleManagerBody,
} from '../lib/dialogs/ConditionalFormattingDialogs.tsx';
import {
  CfQuickRuleBody,
  quickRuleData,
} from '../lib/dialogs/CfQuickRuleDialog.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const light: ThemeConfig = {
  token: { controlHeight: 32, colorBorder: '#345678' },
};
const dark: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: { controlHeight: 48, colorBorder: '#aabbee' },
};
let host: HTMLElement;
let root: Root;
let consumerTheme: ThemeConfig;
let designer: Designer;

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  consumerTheme = light;
  designer = Object.assign(Object.create(Designer.prototype), {
    resources: {},
    getWorkbook: () => ({
      getActiveSheet: () => ({ name: () => 'Sheet1' }),
      getSheetCount: () => 1,
      getSheet: () => ({ name: () => 'Sheet1' }),
    }),
  });
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});
function render(node: ReactNode): void {
  root.render(createElement(ConfigProvider, { theme: consumerTheme }, node));
}
function control<T extends HTMLElement>(selector: string): T {
  const element = host.querySelector<T>(selector);
  if (!element) throw new Error('Missing control: ' + selector);
  return element;
}
describe('consumer-themed conditional formatting editors', () => {
  it('reflows the three scale columns while preserving the draft and the focused value field', () => {
    const data = {
      type: 0,
      valueFormat: '3-Color Scale',
      minValue: '12',
      minColor: '#123456',
      midColor: '#abcdef',
      maxColor: '#fedcba',
    };
    const update = vi.fn();
    const draw = () =>
      render(createElement(NewFormattingRuleBody, { designer, data, update }));
    act(draw);
    const surface = control('.gc-cf-rule-dialog');
    const field = control<HTMLInputElement>('.gc-cf-scale-col input');
    const selected = control('[role=option][aria-selected=true]');
    const preview = control('.gc-cf-scale-preview');
    const gradient = preview.style.background;
    expect(gradient).toBe('linear-gradient(90deg, #123456, #abcdef, #fedcba)');
    expect(host.querySelectorAll('.gc-cf-scale-col')).toHaveLength(3);
    expect(surface.style.getPropertyValue('--sjs-dialog-control-height')).toBe(
      '32px',
    );
    act(() => field.focus());
    consumerTheme = dark;
    act(draw);
    expect(surface.style.getPropertyValue('--sjs-dialog-control-height')).toBe(
      '48px',
    );
    expect(control('.gc-cf-scale-col input')).toBe(field);
    expect(control('[role=option][aria-selected=true]')).toBe(selected);
    expect(document.activeElement).toBe(field);
    expect(field.value).toBe('12');
    expect(preview.style.background).toBe(gradient);
    expect(update).not.toHaveBeenCalled();
  });
  it('rescales the manager viewport without changing row order, selection or workbook style', () => {
    const rows = [
      {
        index: 1,
        ruleType: 1,
        description: 'North',
        appliesTo: 'A1',
        stopIfTrue: true,
        kind: 'cellValue',
        style: { backColor: '#ff0000' },
      },
    ];
    const data = { rules: rows, selected: 0 };
    const update = vi.fn();
    const draw = () =>
      render(createElement(RuleManagerBody, { designer, data, update }));
    act(draw);
    const viewport = control('.gc-cf-manager-table');
    const row = control('tbody tr[data-row-key="1"]');
    const swatch = control('.gc-cf-format-swatch');
    expect(viewport.style.maxHeight).toBe('256px');
    expect(viewport.style.overflow).toBe('auto');
    act(() => row.focus());
    consumerTheme = dark;
    act(draw);
    expect(viewport.style.maxHeight).toBe('384px');
    expect(control('tbody tr[data-row-key="1"]')).toBe(row);
    expect(row.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(row);
    expect(swatch.style.backgroundColor).toBe('rgb(255, 0, 0)');
    expect(
      control<HTMLInputElement>('tbody input[type=checkbox]').checked,
    ).toBe(true);
    expect(update).not.toHaveBeenCalled();
  });
  it('themes the quick preview border without changing the preset or range values', () => {
    const data = { ...quickRuleData('between'), value1: '1', value2: '9' };
    const update = vi.fn();
    const draw = () =>
      render(createElement(CfQuickRuleBody, { designer, data, update }));
    act(draw);
    const preview = control('.gc-cf-quick-preview');
    const field = control<HTMLInputElement>('input[aria-label="Between"]');
    expect(preview.style.borderColor).toBe('rgb(52, 86, 120)');
    const background = preview.style.backgroundColor;
    expect(background).toBe('rgb(255, 182, 193)');
    act(() => field.focus());
    consumerTheme = dark;
    act(draw);
    expect(preview.style.borderColor).toBe('rgb(170, 187, 238)');
    expect(preview.style.backgroundColor).toBe(background);
    expect(control('input[aria-label="Between"]')).toBe(field);
    expect(document.activeElement).toBe(field);
    expect(field.value).toBe('1');
    expect(update).not.toHaveBeenCalled();
  });
});
