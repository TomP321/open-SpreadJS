// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import {
  NewTableStyleBody,
  NewPivotStyleBody,
} from '../lib/dialogs/TableStyleDialogs.tsx';
import { NameManager } from '../lib/dialogs/NameManager.tsx';
import {
  InsertFunctionBody,
  FunctionArgumentsBody,
} from '../lib/dialogs/FunctionDialogs.tsx';
import { englishResources } from '../lib/resources.ts';
import { stubCanvas2d } from './canvas-stub.js';

stubCanvas2d();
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
const designer: Designer = Object.assign(Object.create(Designer.prototype), {
  resources: englishResources,
  functionArgumentPicker: vi.fn(),
});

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

describe('consumer-themed style, name and function dialogs', () => {
  it.each([
    {
      Body: NewTableStyleBody,
      element: 1,
      stripe: 'firstColumnStripSize',
      id: 'gc-table-style-name-input',
      widths: ['161px', '242px'],
    },
    {
      Body: NewPivotStyleBody,
      element: 3,
      stripe: 'firstColumnStripSize',
      id: 'gc-pivot-style-name-input',
      widths: ['128px', '192px'],
    },
  ])(
    'updates style groups and preview dimensions without losing draft fields ($id)',
    ({ Body, element, stripe, id, widths }) => {
      const data = { name: 'Budget style', element, sizes: { [stripe]: 4 } };
      const update = vi.fn();
      const draw = () =>
        render(createElement(Body, { designer, data, update }));
      act(draw);
      const field = control<HTMLInputElement>('#' + id);
      const group = control('.gc-table-style-elements');
      const option = control('[role=option][aria-selected=true]');
      const canvas = control<HTMLCanvasElement>('canvas');
      expect(group.style.borderColor).toBe('rgb(52, 86, 120)');
      expect(option.style.minHeight).toBe('32px');
      expect(canvas.style.width).toBe(widths[0]);
      act(() => field.focus());
      consumerTheme = dark;
      act(draw);
      expect(group.style.borderColor).toBe('rgb(170, 187, 238)');
      expect(option.style.minHeight).toBe('48px');
      expect(canvas.style.width).toBe(widths[1]);
      expect(control('[role=option][aria-selected=true]')).toBe(option);
      expect(control('#' + id)).toBe(field);
      expect(document.activeElement).toBe(field);
      expect(field.value).toBe('Budget style');
      expect(
        control('[role=combobox][aria-label="Stripe Size"]').textContent,
      ).toBe('4');
      expect(update).not.toHaveBeenCalled();
    },
  );

  it('resizes Name Manager while preserving live name selection and focus', () => {
    const workbook = new GC.Spread.Sheets.Workbook();
    try {
      workbook.addCustomName('Budget', '=42', 0, 0);
      const liveDesigner: Designer = Object.assign(
        Object.create(Designer.prototype),
        {
          resources: englishResources,
          getWorkbook: () => workbook,
          gc: GC,
        },
      );
      const update = vi.fn();
      const draw = () =>
        render(
          createElement(NameManager, {
            designer: liveDesigner,
            data: { selected: 'Budget' },
            update,
          }),
        );
      act(draw);
      const list = control('[role=listbox]');
      const row = control('[role=option]');
      const filter = control('[role=combobox]');
      expect(list.style.minHeight).toBe('224px');
      expect(row.textContent).toContain('42');
      act(() => filter.focus());
      consumerTheme = dark;
      act(draw);
      expect(list.style.minHeight).toBe('336px');
      expect(control('[role=combobox]')).toBe(filter);
      expect(document.activeElement).toBe(filter);
      expect(row.getAttribute('aria-selected')).toBe('true');
      expect(row.textContent).toContain('Budget');
      expect(update).not.toHaveBeenCalled();
    } finally {
      workbook.destroy();
    }
  });

  it('adapts function search and argument fields to control height while preserving values', () => {
    const update = vi.fn();
    const draw = () =>
      render(
        createElement(InsertFunctionBody, {
          designer,
          data: { search: 'SUM', function: 'SUM' },
          update,
        }),
      );
    act(draw);
    const search = control<HTMLInputElement>('input');
    expect(search.style.flexBasis).toBe('256px');
    act(() => search.focus());
    consumerTheme = dark;
    act(draw);
    expect(search.style.flexBasis).toBe('384px');
    expect(control('input')).toBe(search);
    expect(document.activeElement).toBe(search);
    expect(search.value).toBe('SUM');
    const drawArgs = () =>
      render(
        createElement(FunctionArgumentsBody, {
          designer,
          data: { function: 'SUM', args: ['=A1', '=42'] },
          update,
        }),
      );
    act(drawArgs);
    const argument = control<HTMLInputElement>('input[aria-label="number1"]');
    const editor = argument.parentElement!;
    expect(editor.style.flexBasis).toBe('384px');
    act(() => argument.focus());
    consumerTheme = light;
    act(drawArgs);
    expect(editor.style.flexBasis).toBe('256px');
    expect(control('input[aria-label="number1"]')).toBe(argument);
    expect(document.activeElement).toBe(argument);
    expect(argument.value).toBe('=A1');
    expect(host.textContent).toContain('Formula = SUM(A1,42)');
    expect(update).not.toHaveBeenCalled();
  });
});
