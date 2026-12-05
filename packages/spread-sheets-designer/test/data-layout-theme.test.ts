// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement, type FC } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import type { DialogData } from '../lib/designer-api.ts';
import {
  RemoveDuplicatesBody,
  SortDialogBody,
  SubtotalDialogBody,
  TextToColumnsWizard,
  duplicateDataFromSelection,
  sortDataFromSelection,
  subtotalDataFromSelection,
  textToColumnsDataFromSelection,
  type BodyProps,
} from '../lib/dialogs/DataDialogs.tsx';
import { stubCanvas2d } from './canvas-stub.js';

stubCanvas2d();
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let host: HTMLElement;
let root: Root;
let workbook: InstanceType<typeof GC.Spread.Sheets.Workbook>;
let designer: Designer;

const light: ThemeConfig = {
  token: { controlHeight: 32, paddingSM: 13, colorBorder: '#345678' },
};
const dark: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    controlHeight: 48,
    paddingSM: 19,
    colorBorder: '#aabbee',
  },
};

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  workbook = new GC.Spread.Sheets.Workbook();
  const sheet = workbook.getActiveSheet();
  sheet.setValue(0, 0, 'Region');
  sheet.setValue(0, 1, 'Total');
  sheet.setValue(1, 0, 'North');
  sheet.setValue(1, 1, 4);
  sheet.setSelection(0, 0, 2, 2);
  designer = Object.assign(Object.create(Designer.prototype), {
    getWorkbook: () => workbook,
    resources: {},
    gc: GC,
  });
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  workbook.destroy();
});

function fixture(Body: FC<BodyProps>, initial: DialogData) {
  let data = initial;
  let consumerTheme = light;
  const update = (path: string | undefined, value: unknown) => {
    if (!path) throw new Error('Missing binding path');
    data = { ...data, [path]: value };
    draw();
  };
  function draw() {
    root.render(
      createElement(
        ConfigProvider,
        { theme: consumerTheme },
        createElement(Body, { designer, data, update }),
      ),
    );
  }
  act(draw);
  return {
    data: () => data,
    darken: () => {
      consumerTheme = dark;
      act(draw);
    },
  };
}

function control<T extends HTMLElement>(selector: string): T {
  const element = host.querySelector<T>(selector);
  if (!element) throw new Error('Missing control: ' + selector);
  return element;
}

describe('consumer-themed Data dialog layout', () => {
  it('resizes the duplicate-column list while preserving the chosen columns', () => {
    const { data, darken } = fixture(
      RemoveDuplicatesBody,
      duplicateDataFromSelection(designer),
    );
    const list = control('.gc-rd-list');
    const column = control<HTMLInputElement>('input[aria-label="ColumnA"]');
    expect(list.style.maxHeight).toBe('160px');
    expect(list.style.borderColor).toBe('rgb(52, 86, 120)');
    act(() => column.click());
    expect(data().checked).toEqual([false, true]);
    darken();
    expect(control('.gc-rd-list')).toBe(list);
    expect(control('input[aria-label="ColumnA"]')).toBe(column);
    expect(list.style.maxHeight).toBe('240px');
    expect(list.style.borderColor).toBe('rgb(170, 187, 238)');
    expect(column.checked).toBe(false);
    expect(workbook.getActiveSheet().getValue(1, 1)).toBe(4);
  });

  it('scales the wizard fieldset and preview with the theme without resetting mode', () => {
    const { data, darken } = fixture(
      TextToColumnsWizard,
      textToColumnsDataFromSelection(designer),
    );
    const group = control('fieldset.gc-t2c-type');
    const canvas = control<HTMLCanvasElement>('.gc-t2c-preview-canvas');
    const fixedWidth = control<HTMLInputElement>(
      'input[aria-label="Fixed width"]',
    );
    expect(group.style.borderColor).toBe('rgb(52, 86, 120)');
    expect(canvas.style.height).toBe('128px');
    act(() => fixedWidth.click());
    expect(data().mode).toBe('Fixed width');
    darken();
    expect(control('fieldset.gc-t2c-type')).toBe(group);
    expect(control('.gc-t2c-preview-canvas')).toBe(canvas);
    expect(group.style.borderColor).toBe('rgb(170, 187, 238)');
    expect(canvas.style.height).toBe('192px');
    expect(fixedWidth.checked).toBe(true);
  });

  it('uses the scrolled ruler coordinates when inserting a fixed-width break', () => {
    const initial = textToColumnsDataFromSelection(designer);
    const { data } = fixture(TextToColumnsWizard, {
      ...initial,
      step: 2,
      mode: 'Fixed width',
    });
    const ruler = control('[data-testid="fixed-width-preview"]');
    ruler.scrollLeft = 72;
    act(() =>
      ruler.dispatchEvent(
        new MouseEvent('mousedown', { clientX: 8, bubbles: true }),
      ),
    );
    expect(data().breaks).toEqual([10]);
  });

  it.each([
    [SortDialogBody, sortDataFromSelection, '.gc-custom-sort-list', 9],
    [SubtotalDialogBody, subtotalDataFromSelection, '.gc-subtotal-columns', 4],
  ] as const)(
    'scales scrollable data collections without remounting',
    (Body, initial, selector, rows) => {
      const { data, darken } = fixture(Body, initial(designer));
      const list = control(selector);
      const initialData = data();
      expect(list.style.maxHeight).toBe(`${32 * rows}px`);
      darken();
      expect(control(selector)).toBe(list);
      expect(list.style.maxHeight).toBe(`${48 * rows}px`);
      expect(data()).toBe(initialData);
    },
  );
});
