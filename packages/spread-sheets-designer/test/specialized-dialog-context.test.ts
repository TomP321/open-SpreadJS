// @vitest-environment jsdom
import { StrictMode, act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import {
  SettingsBody,
  type SettingsDialogData,
} from '../lib/dialogs/SettingsDialog.tsx';
import { FormatDialogContent } from '../lib/dialogs/FormatDialog.tsx';
import { spreadSettingTabs } from '../lib/settings-model.ts';
import { englishResources } from '../lib/resources.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let host: HTMLElement;
let root: Root;
beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

function designerFixture(): Designer {
  return Object.assign(Object.create(Designer.prototype), {
    gc: GC,
    resources: englishResources,
    dialog: { initialTab: 'number' },
    getWorkbook: () => null,
    showBuiltInFileIcons: vi.fn(),
  });
}

function edit(input: HTMLInputElement, value: string): void {
  act(() => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

it('scopes Settings rows and actions to their dialog and reads replacement drafts', () => {
  const first = designerFixture();
  const second = designerFixture();
  const firstUpdate = vi.fn();
  const secondUpdate = vi.fn();
  let firstData: SettingsDialogData = {
    values: { scrollPixel: 2, allowUserDragDrop: true },
  };
  const secondData: SettingsDialogData = {
    values: { scrollPixel: 7, allowUserDragDrop: false },
  };
  const render = () =>
    root.render(
      createElement(
        StrictMode,
        null,
        createElement(SettingsBody, {
          designer: first,
          data: firstData,
          update: firstUpdate,
          tabs: spreadSettingTabs,
          kind: 'spread',
        }),
        createElement(SettingsBody, {
          designer: second,
          data: secondData,
          update: secondUpdate,
          tabs: spreadSettingTabs,
          kind: 'spread',
        }),
      ),
    );
  act(render);
  const dialogs = host.querySelectorAll('.gc-settings-dialog');
  const firstInput = dialogs[0]!.querySelector<HTMLInputElement>(
    'input[aria-label="Scroll by <pixels>"]',
  )!;
  const secondInput = dialogs[1]!.querySelector<HTMLInputElement>(
    'input[aria-label="Scroll by <pixels>"]',
  )!;
  expect(firstInput.value).toBe('2');
  expect(secondInput.value).toBe('7');
  edit(firstInput, '9');
  expect(firstUpdate).toHaveBeenLastCalledWith('values', {
    scrollPixel: 9,
    allowUserDragDrop: true,
  });
  expect(secondUpdate).not.toHaveBeenCalled();
  firstData = { values: { scrollPixel: 11, allowUserDragDrop: false } };
  act(render);
  expect(
    dialogs[0]!.querySelector('input[aria-label="Scroll by <pixels>"]'),
  ).toBe(firstInput);
  expect(firstInput.value).toBe('11');
  expect(secondInput.value).toBe('7');
  act(() =>
    Array.from(dialogs[1]!.querySelectorAll('button'))
      .find((button) => button.textContent === 'Manage Icons')!
      .click(),
  );
  expect(second.showBuiltInFileIcons).toHaveBeenCalledOnce();
  expect(first.showBuiltInFileIcons).not.toHaveBeenCalled();
});

it('scopes Format Cells tab edits and replacement data to their own dialog', () => {
  const designer = designerFixture();
  const firstUpdate = vi.fn();
  let firstData = { category: 'Number', decimals: 2 };
  let secondData = { category: 'Number', decimals: 5 };
  const secondUpdate = vi.fn((path: string | undefined, value: unknown) => {
    if (path === 'decimals' && typeof value === 'number') {
      secondData = { ...secondData, decimals: value };
      render();
    }
  });
  const render = () =>
    root.render(
      createElement(
        StrictMode,
        null,
        createElement(FormatDialogContent, {
          designer,
          data: firstData,
          update: firstUpdate,
        }),
        createElement(FormatDialogContent, {
          designer,
          data: secondData,
          update: secondUpdate,
        }),
      ),
    );
  act(render);
  const dialogs = host.querySelectorAll('.gc-format-dialog-content');
  const firstInput = dialogs[0]!.querySelector<HTMLInputElement>(
    'input[aria-label="Decimal places:"]',
  )!;
  const secondInput = dialogs[1]!.querySelector<HTMLInputElement>(
    'input[aria-label="Decimal places:"]',
  )!;
  expect(firstInput.value).toBe('2');
  expect(secondInput.value).toBe('5');
  edit(secondInput, '8');
  expect(secondUpdate).toHaveBeenLastCalledWith('decimals', 8);
  expect(firstUpdate).not.toHaveBeenCalled();
  firstData = { category: 'Number', decimals: 4 };
  act(render);
  expect(dialogs[0]!.querySelector('input[aria-label="Decimal places:"]')).toBe(
    firstInput,
  );
  expect(firstInput.value).toBe('4');
  expect(secondInput.value).toBe('8');
});
