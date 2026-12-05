// @vitest-environment jsdom
/* TASK 111: Find and Replace expands with its active content rather than
 * imposing the old frame's fixed pixel rectangle on Ant Design. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ConfigProvider } from 'antd';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';
import { getTemplate } from '../lib/designer-registry.ts';
import {
  FIND_REPLACE_TEMPLATE,
  registerBuiltinTemplates,
} from '../lib/dialogs/templates.ts';
import type { DialogState } from '../lib/designer-api.ts';
import { englishResources } from '../lib/resources.ts';
import { FindReplaceController } from '../lib/find.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let host: HTMLElement;
let root: Root;
let designer: Designer;
let entry: DialogState;
let workbook: InstanceType<typeof GC.Spread.Sheets.Workbook>;

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  workbook = new GC.Spread.Sheets.Workbook();
  workbook.getActiveSheet().setValue(0, 0, 'North');
  designer = Object.assign(Object.create(Designer.prototype), {
    gc: GC,
    resources: englishResources,
    getWorkbook: () => workbook,
    closeDialog: vi.fn(),
    invalidate: vi.fn(),
  });
  Object.assign(designer, {
    findController: new FindReplaceController(designer),
  });
  registerBuiltinTemplates(designer);
  entry = {
    name: FIND_REPLACE_TEMPLATE,
    template: getTemplate(FIND_REPLACE_TEMPLATE)!,
    nonce: 0,
    data: { searchText: 'North', activeTab: 'find', lookIn: 'values' },
  };
  render(40);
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

function checkExpansion(): void {
  expect(host.querySelector('table')).toBeNull();
  expect(host.querySelector('[role=combobox]')).toBeNull();
  const options = host.querySelector<HTMLButtonElement>(
    'button[aria-label="Option"]',
  )!;
  act(() => options.click());
  expect(options.getAttribute('aria-expanded')).toBe('true');
  expect(host.querySelectorAll('[role=combobox]')).toHaveLength(3);
  expect(host.querySelectorAll('input[type=checkbox]')).toHaveLength(4);
  const combo = host.querySelector<HTMLElement>('.gc-find-select')!;
  expect(combo.style.width).toBe('200px');
  expect(combo.style.maxWidth).toBe('100%');
  act(() =>
    host
      .querySelector<HTMLButtonElement>('button[aria-label="Find All"]')!
      .click(),
  );
  render(40);
  const results = host.querySelector<HTMLElement>('.gc-find-results')!;
  expect(results.querySelector('table')?.textContent).toContain('North');
  expect(results.style.maxHeight).toBe('200px');
  expect(results.style.overflowY).toBe('auto');
}

describe('Find and Replace per-tab dialog layout (TASK 111)', () => {
  it('exposes the active tab on the dialog root (ModelessDialogFrame)', async () => {
    const src = readFileSync(
      resolve(process.cwd(), 'lib/dialogs/ModelessDialogFrame.tsx'),
      'utf8',
    );
    expect(src).toMatch(/data-active-tab=\{activeTab\}/);
  });

  it('expands on Replace to include the second editor, options and results', () => {
    act(() =>
      Array.from(host.querySelectorAll<HTMLButtonElement>('[role=tab]'))
        .find((tab) => tab.textContent === 'Replace')!
        .click(),
    );
    expect(
      host.querySelector('[role=dialog]')?.getAttribute('data-active-tab'),
    ).toBe('replace');
    expect(host.querySelector('[aria-label="Replace with:"]')).not.toBeNull();
    checkExpansion();
  });

  it('expands on Find to reveal options and results while keeping one editor', () => {
    expect(host.querySelector('[aria-label="Find what:"]')).not.toBeNull();
    expect(host.querySelector('[aria-label="Replace with:"]')).toBeNull();
    checkExpansion();
    render(48);
    expect(
      host
        .querySelector<HTMLElement>('.gc-dialog-token-surface')
        ?.style.getPropertyValue('--sjs-dialog-control-height'),
    ).toBe('48px');
    expect(
      host.querySelector<HTMLElement>('.gc-find-select')?.style.width,
    ).toBe('240px');
    expect(
      host.querySelector<HTMLElement>('.gc-find-results')?.style.maxHeight,
    ).toBe('240px');
    expect(entry.data.searchText).toBe('North');
  });
});
