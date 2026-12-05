// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import type { DesignerApi } from '../lib/designer-api.ts';
import {
  SettingsBody,
  type SettingsDialogData,
} from '../lib/dialogs/SettingsDialog.tsx';
import {
  spreadSettingTabs,
  sheetSettingTabs,
  readSettings,
  workbookSettingsOwner,
  worksheetSettingsOwner,
} from '../lib/settings-model.ts';
import { englishResources } from '../lib/resources.ts';
import { themeColorBases, themeSwatchColor } from '../lib/color-gallery.ts';
import { stubCanvas2d } from './canvas-stub.js';

stubCanvas2d();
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

function fixture(kind: 'spread' | 'sheet', initial: SettingsDialogData = {}) {
  const workbook = new GC.Spread.Sheets.Workbook();
  const showDialog = vi.fn();
  const showBuiltInFileIcons = vi.fn();
  const designer: DesignerApi = Object.assign(
    Object.create(Designer.prototype),
    {
      gc: GC,
      getWorkbook: () => workbook,
      resources: englishResources,
      showDialog,
      showBuiltInFileIcons,
    },
  );
  const tabs = kind === 'spread' ? spreadSettingTabs : sheetSettingTabs;
  const owner =
    kind === 'spread'
      ? workbookSettingsOwner(workbook)
      : worksheetSettingsOwner(workbook.getActiveSheet());
  let data: SettingsDialogData = {
    values: readSettings(owner, tabs),
    ...initial,
  };
  const update = vi.fn((path: string | undefined, value: unknown) => {
    if (path) data = { ...data, [path]: value };
    render();
  });
  const render = () =>
    root.render(
      createElement(SettingsBody, { designer, kind, tabs, data, update }),
    );
  act(render);
  return {
    workbook,
    update,
    showDialog,
    showBuiltInFileIcons,
    data: () => data,
  };
}
function control<T extends HTMLElement>(
  selector: string,
  parent: ParentNode = host,
): T {
  const element = parent.querySelector<T>(selector);
  if (!element) throw new Error('Missing control: ' + selector);
  return element;
}
function named(
  role: string,
  label: string,
  parent: ParentNode = host,
): HTMLElement {
  const element = Array.from(parent.querySelectorAll<HTMLElement>(role)).find(
    (item) =>
      (item.getAttribute('aria-label') ?? item.textContent?.trim()) === label,
  );
  if (!element) throw new Error('Missing control: ' + label);
  return element;
}
function click(element: HTMLElement): void {
  act(() => element.click());
}
function press(element: HTMLElement, key: string): void {
  act(() =>
    element.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    ),
  );
}
function edit(
  element: HTMLInputElement | HTMLTextAreaElement,
  value: string,
): void {
  const prototype =
    element instanceof HTMLInputElement
      ? HTMLInputElement.prototype
      : HTMLTextAreaElement.prototype;
  act(() => {
    Object.getOwnPropertyDescriptor(prototype, 'value')?.set?.call(
      element,
      value,
    );
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

describe('Ant Design settings controls', () => {
  it('keeps typed settings drafts, all tabs, native named radio groups and settings actions', () => {
    const { workbook, data, showBuiltInFileIcons } = fixture('spread');
    const tabs = Array.from(host.querySelectorAll<HTMLElement>('[role=tab]'));
    expect(tabs.map((tab) => tab.textContent)).toEqual([
      'General',
      'ScrollBars',
      'Calculation',
      'Tab Strip',
      'Clipboard',
      'Custom Lists',
      'Named Patterns',
    ]);
    expect(tabs.every((tab) => tab.tabIndex === 0)).toBe(true);
    const drag = Array.from(host.querySelectorAll('label')).find(
      (label) => label.textContent === 'Allow Drag and Drop',
    )!;
    click(control('input', drag));
    expect(data().values?.allowUserDragDrop).toBe(false);
    expect(workbook.options.allowUserDragDrop).toBe(true);
    const pixel = control<HTMLInputElement>(
      'input[aria-label="Scroll by <pixels>"]',
    );
    expect(pixel.min).toBe('1');
    edit(pixel, '8');
    expect(data().values?.scrollPixel).toBe(8);
    edit(pixel, '');
    expect(data().values?.scrollPixel).toBe(0);
    const combo = control('[role=combobox][aria-label="Drag Header to Move"]');
    click(combo);
    const list = document.getElementById(
      combo.getAttribute('aria-controls') ?? '',
    )!;
    const choices = Array.from(
      list.querySelectorAll<HTMLElement>('[role=option]'),
    );
    expect(choices.length).toBeGreaterThan(1);
    click(choices[1]);
    expect(data().values?.allowDragHeaderToMove).toBe(1);
    click(named('button', 'Manage Icons'));
    expect(showBuiltInFileIcons).toHaveBeenCalledOnce();
    click(tabs[2]);
    expect(data().tabOption).toBe('calculation');
    const radios = Array.from(
      host.querySelectorAll<HTMLInputElement>(
        'input[name="gc-setting-referenceStyle"]',
      ),
    );
    expect(radios).toHaveLength(2);
    expect(radios[0].checked).toBe(true);
    click(radios[1]);
    expect(data().values?.referenceStyle).toBe(1);
    expect(radios[1].checked).toBe(true);
  });

  it('preserves custom list selection, keyboard navigation, add and protected deletion', () => {
    const { data } = fixture('spread', {
      tabOption: 'customList',
      customLists: [['Red', 'Green']],
    });
    const list = control('[role=listbox]');
    const options = Array.from(
      list.querySelectorAll<HTMLElement>('[role=option]'),
    );
    const deleteButton = named('button', 'Delete') as HTMLButtonElement;
    expect(deleteButton.disabled).toBe(true);
    expect(options[0].getAttribute('aria-selected')).toBe('true');
    act(() => options[0].focus());
    press(options[0], 'ArrowDown');
    expect(document.activeElement).toBe(options[1]);
    expect(data().customListIndex).toBe(1);
    expect(deleteButton.disabled).toBe(true);
    click(options.at(-1)!);
    expect(data().customListIndex).toBe(options.length - 1);
    expect(deleteButton.disabled).toBe(false);
    click(deleteButton);
    expect(data().customLists).toEqual([]);
    expect(data().customListIndex).toBe(0);
    edit(control('textarea'), 'One\nTwo');
    click(named('button', 'Add'));
    expect(data().customLists).toEqual([['One', 'Two']]);
    expect(data().customListText).toBe('');
  });

  it('maintains named pattern rows and adds, replaces and deletes entries without applying to the workbook', () => {
    const { data } = fixture('spread', {
      tabOption: 'namedPattern',
      patterns: [{ name: 'Code', pattern: '000' }],
    });
    const row = control('[role=option]');
    click(row);
    expect(data().patternName).toBe('Code');
    expect(data().patternValue).toBe('000');
    expect(row.getAttribute('aria-selected')).toBe('true');
    edit(control('textarea'), 'AAA');
    click(named('button', 'Add'));
    expect(data().patterns).toEqual([{ name: 'Code', pattern: 'AAA' }]);
    click(named('button', 'Delete'));
    expect(data().patterns).toEqual([]);
    expect(data().patternName).toBe('');
    expect(data().patternValue).toBe('');
  });

  it('resolves workbook theme colors and opens the palette with Enter', () => {
    const { workbook, data } = fixture('sheet', { tabOption: 'gridlines' });
    const combo = control('[role=combobox][aria-label="Gridline Color"]');
    press(combo, 'Enter');
    expect(combo.getAttribute('aria-expanded')).toBe('true');
    const menu = control('[role=menu][aria-label="Gridline Color"]', document);
    const color = named('[role=menuitem]', 'Accent 1', menu);
    click(color);
    expect(data().values?.gridlineColor).toBe(
      themeSwatchColor(
        themeColorBases(workbook.getActiveSheet()),
        4,
        0,
      ).toUpperCase(),
    );
    expect(combo.getAttribute('aria-expanded')).toBe('false');
  });

  it('clears the gridline color with No Color', () => {
    const { data } = fixture('sheet', { tabOption: 'gridlines' });
    const combo = control('[role=combobox][aria-label="Gridline Color"]');
    click(combo);
    expect(combo.getAttribute('aria-expanded')).toBe('true');
    click(
      named(
        '[role=menuitem]',
        'No Color',
        control('[role=menu][aria-label="Gridline Color"]', document),
      ),
    );
    expect(data().values?.gridlineColor).toBe('');
  });

  it('opens the custom color dialog and switches header subtabs', () => {
    const { data, showDialog } = fixture('sheet', {
      tabOption: 'gridlines',
      values: { gridlineColor: '' },
    });
    const combo = control('[role=combobox][aria-label="Gridline Color"]');
    click(combo);
    click(
      named(
        '[role=menuitem]',
        'More Colors...',
        control('[role=menu][aria-label="Gridline Color"]', document),
      ),
    );
    expect(showDialog).toHaveBeenCalledWith(
      'tabColorDialog',
      { red: '', green: '', blue: '', current: '#FFFFFF' },
      expect.any(Function),
    );
    click(named('[role=tab]', 'Headers'));
    click(named('[role=tab]', 'Row Headers'));
    expect(data().subTabOption).toBe('rowHeaders');
  });
});
