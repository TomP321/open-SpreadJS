// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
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

const light: ThemeConfig = {
  token: {
    controlHeight: 32,
    colorBorder: '#345678',
    colorBorderSecondary: '#285378',
    paddingSM: 13,
    fontSize: 15,
  },
};
const dark: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    controlHeight: 48,
    colorBorder: '#aabbee',
    colorBorderSecondary: '#bbccee',
    paddingSM: 19,
    fontSize: 20,
  },
};

function fixture(kind: 'spread' | 'sheet', initial: SettingsDialogData) {
  const workbook = new GC.Spread.Sheets.Workbook();
  const designer: DesignerApi = Object.assign(
    Object.create(Designer.prototype),
    {
      gc: GC,
      getWorkbook: () => workbook,
      resources: englishResources,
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
  let consumerTheme = light;
  const update = vi.fn((path: string | undefined, value: unknown) => {
    if (path) data = { ...data, [path]: value };
    draw();
  });
  function draw() {
    root.render(
      createElement(
        ConfigProvider,
        { theme: consumerTheme },
        createElement(SettingsBody, { designer, data, update, tabs, kind }),
      ),
    );
  }
  const render = (next: ThemeConfig) => {
    consumerTheme = next;
    act(draw);
  };
  render(light);
  return { render, workbook, data: () => data };
}
function control<T extends HTMLElement>(selector: string): T {
  const result = host.querySelector<T>(selector);
  if (!result) throw new Error('Missing control: ' + selector);
  return result;
}

describe('consumer-themed settings layout', () => {
  it('keeps the wide group and its draft when row and legend tokens change', () => {
    const { render, data, workbook } = fixture('spread', {});
    const group = control<HTMLFieldSetElement>(
      'fieldset.gc-setting-group-wide',
    );
    const columns = control('.gc-setting-group-cols');
    const legend = control('legend');
    const editor = control<HTMLInputElement>(
      'input[aria-label="Scroll by <pixels>"]',
    );
    expect(getComputedStyle(columns).flexWrap).toBe('wrap');
    expect(columns.children).toHaveLength(2);
    expect(group.contains(editor)).toBe(true);
    expect(legend.style.borderBottomColor).toBe('rgb(40, 83, 120)');
    expect(editor.style.width).toBe('128px');
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )?.set?.call(editor, '8');
      editor.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(data().values?.scrollPixel).toBe(8);
    const originalPixel = workbook.options.scrollPixel;

    render(dark);
    expect(control('fieldset.gc-setting-group-wide')).toBe(group);
    expect(control('input[aria-label="Scroll by <pixels>"]')).toBe(editor);
    expect(legend.style.borderBottomColor).toBe('rgb(187, 204, 238)');
    expect(legend.style.fontSize).toBe('20px');
    expect(editor.style.width).toBe('192px');
    expect(editor.value).toBe('8');
    expect(workbook.options.scrollPixel).toBe(originalPixel);
  });

  it('updates the selection policy fieldset without replacing its radio group', () => {
    const { render } = fixture('sheet', {});
    const group = control<HTMLFieldSetElement>(
      'fieldset.gc-setting-group-bordered',
    );
    const radio = control<HTMLInputElement>(
      'input[name="gc-setting-selectionPolicy"]',
    );
    expect(group.style.borderColor).toBe('rgb(52, 86, 120)');
    expect(group.style.padding).toBe('13px');
    render(dark);
    expect(control('input[name="gc-setting-selectionPolicy"]')).toBe(radio);
    expect(group.style.borderColor).toBe('rgb(170, 187, 238)');
    expect(group.style.padding).toBe('19px');
  });

  it.each([
    ['customList', 'gc-custom-list-entries', 7, { customListText: 'One\nTwo' }],
    ['namedPattern', 'gc-setting-pattern-text', 2, { patternValue: '000' }],
  ] as const)(
    'resizes the %s editor without losing its text',
    (tabOption, className, rows, initial) => {
      const { render } = fixture('spread', { tabOption, ...initial });
      const editor = control<HTMLTextAreaElement>(`textarea.${className}`);
      const value = editor.value;
      expect(editor.style.minHeight).toBe(`${32 * rows}px`);
      render(dark);
      expect(control(`textarea.${className}`)).toBe(editor);
      expect(editor.style.minHeight).toBe(`${48 * rows}px`);
      expect(editor.value).toBe(value);
    },
  );
});
