// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 152 — the checks TASK 148 recorded as NOT RUN: dark theme of the remaining dialogs,
 * Alt+letter accelerators, and the visual-state/keyboard behaviour of the Conditional Formatting
 * editors, Insert Chart, Page Setup, Text to Columns and the Format Cells tabs.
 * Everything below was measured black-box on the trial at apps/designer-compare
 * `?side=official&platform=win` with real Playwright events (battery `.probe/t152/batt.mjs`,
 * dumps `batt-official-{light,dark}-1400.json`, DOM blueprints `domp-official.json`,
 * `radios-official.json`); this file pins the DOM/CSS rules that implement them.
 */
import React, { act } from 'react';
import { ConfigProvider, theme } from 'antd';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import fs from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';
import {
  CustomRadio,
  CustomRadioGroup,
  ParkedClipboardEditors,
  TrialSpinner,
} from '../lib/dialogs/custom-widgets.tsx';
import {
  NewFormattingRuleBody,
  RuleManagerBody,
} from '../lib/dialogs/ConditionalFormattingDialogs.tsx';
import {
  PageMargins,
  PageSetupPage,
  PageSheetTab,
} from '../lib/dialogs/InsertDialogs.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const css = fs.readFileSync(resolve(process.cwd(), 'lib/styles.css'), 'utf8');
const one = css.replace(/\s+/g, ' ');
const ruleFor = (selector: string): string => {
  const escaped = selector
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\s+/g, '\\s+');
  return [...one.matchAll(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`, 'g'))]
    .map((m) => m[1])
    .join(' ');
};

let host: HTMLElement;
const roots: any[] = [];
beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
});
afterEach(() => {
  act(() => roots.splice(0).forEach((r) => r.unmount()));
  host.remove();
});

function mount(designer: any): void {
  const root = createRoot(host);
  roots.push(root);
  act(() => root.render(React.createElement(DialogHost, { designer })));
}
function fakeDesigner(template: any, data: any = {}, name = 't152Dialog'): any {
  return {
    dialog: { name, template, data },
    resources: {},
    closeDialog: vi.fn(),
    invalidate: vi.fn(),
    refreshConditionalRuleManager: vi.fn(),
  };
}

describe('trial radio groups: one native group per option set (battery kbd walks)', () => {
  it('CustomRadioGroup labels the group role=radiogroup and gives every CustomRadio the SAME name + tabindex 0 (trial radios-official.json: name="gc-radio-<seq>", ti=0)', () => {
    const html = renderToStaticMarkup(
      React.createElement(CustomRadioGroup, null, [
        React.createElement(CustomRadio, {
          key: 'a',
          label: 'Shift cells right',
          checked: false,
          onChange: () => undefined,
        }),
        React.createElement(CustomRadio, {
          key: 'b',
          label: 'Shift cells down',
          checked: true,
          onChange: () => undefined,
        }),
      ]),
    );
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('gc-radio-group');
    const names = [...html.matchAll(/name="([^"]+)"/g)].map((m) => m[1]);
    expect(names.length).toBe(2);
    expect(names[0]).toBe(names[1]); // ONE shared group name (Chromium: one Tab stop)
    expect(names[0]).toMatch(/^gc-radio/);
    expect((html.match(/tabindex="0"/g) ?? []).length).toBe(2);
  });
  it('two CustomRadioGroups in the same dialog get DIFFERENT names (two stacked dialogs never merge)', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        'div',
        null,
        React.createElement(
          CustomRadioGroup,
          null,
          React.createElement(CustomRadio, {
            label: 'a',
            checked: true,
            onChange: () => undefined,
          }),
        ),
        React.createElement(
          CustomRadioGroup,
          null,
          React.createElement(CustomRadio, {
            label: 'b',
            checked: true,
            onChange: () => undefined,
          }),
        ),
      ),
    );
    const names = new Set(
      [...html.matchAll(/name="([^"]+)"/g)].map((m) => m[1]),
    );
    expect(names.size).toBe(2);
  });
  it('the template Radio GroupBox has named radios with shared binding and keyboard selection (insertCells/deleteCells)', () => {
    const designer = fakeDesigner(
      {
        templateName: 'insertCellsDialogTemplate',
        title: 'I',
        modal: true,
        content: [
          {
            type: 'GroupBox',
            text: 'I',
            className: 'gc-shift-cells-group',
            children: [
              {
                type: 'Radio',
                bindingPath: 'shift',
                value: 'right',
                text: 'Shift cells right',
              },
              {
                type: 'Radio',
                bindingPath: 'shift',
                value: 'down',
                text: 'Shift cells down',
              },
            ],
          },
        ],
        buttons: [],
      },
      { shift: 'down' },
      'insertCellsDialogTemplate',
    );
    mount(designer);
    const group = host.querySelector('[role=radiogroup][aria-label=I]')!;
    expect(group).not.toBeNull();
    expect(group.getAttribute('role')).toBe('radiogroup');
    const inputs = [
      ...group.querySelectorAll<HTMLInputElement>('input[type=radio]'),
    ];
    expect(inputs.length).toBe(2);
    expect(inputs[0]!.name).toBe(inputs[1]!.name);
    expect(inputs[0]!.tabIndex).toBe(0);
    expect(inputs[1]!.tabIndex).toBe(0);
    expect(inputs[0]!.name).not.toBe('');
    const right = group.querySelector<HTMLInputElement>(
      'input[type=radio][aria-label="Shift cells right"]',
    )!;
    const down = group.querySelector<HTMLInputElement>(
      'input[type=radio][aria-label="Shift cells down"]',
    )!;
    expect(right.checked).toBe(false);
    expect(down.checked).toBe(true);
    expect(document.activeElement).toBe(right);
    act(() =>
      right.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: ' ',
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
    expect(right.checked).toBe(true);
    expect(down.checked).toBe(false);
    expect(designer.dialog.data.shift).toBe('right');
    act(() =>
      right.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowDown',
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
    expect(document.activeElement).toBe(down);
    expect(down.checked).toBe(true);
    expect(right.checked).toBe(false);
    expect(designer.dialog.data.shift).toBe('down');
    expect(designer.closeDialog).not.toHaveBeenCalled();
    act(() => right.click());
    expect(designer.dialog.data.shift).toBe('right');
    act(() =>
      right.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
    expect(designer.closeDialog).toHaveBeenCalledWith(
      'insertCellsDialogTemplate',
      true,
    );
  });
  it('template checkbox has one tab stop, an accessible name and a bound value', () => {
    const designer = fakeDesigner(
      {
        templateName: 'protectSheetDialogTemplate',
        title: 'P',
        modal: true,
        content: [
          {
            type: 'CheckBox',
            bindingPath: 'lock',
            text: 'Select locked cells',
          },
        ],
        buttons: [],
      },
      { lock: false },
      'protectSheetDialogTemplate',
    );
    mount(designer);
    const checkbox = host.querySelector<HTMLInputElement>(
      'input[type="checkbox"][aria-label="Select locked cells"]',
    )!;
    expect(checkbox.tabIndex).toBe(0);
    expect(document.activeElement).toBe(checkbox);
    expect(checkbox.checked).toBe(false);
    act(() => checkbox.click());
    expect(checkbox.checked).toBe(true);
    expect(designer.dialog.data.lock).toBe(true);
    act(() =>
      checkbox.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
    expect(checkbox.checked).toBe(false);
    expect(designer.dialog.data.lock).toBe(false);
    expect(designer.closeDialog).not.toHaveBeenCalled();
  });
});

describe('the trial spinner widget (pageSetup / CF rank / Format Cells Indent)', () => {
  it('spinner exposes a named text editor and named increment/decrement buttons', () => {
    const html = renderToStaticMarkup(
      React.createElement(TrialSpinner, {
        ariaLabel: '% normal size',
        value: 100,
        onChange: () => undefined,
      }),
    );
    const fragment = document.createElement('div');
    fragment.innerHTML = html;
    expect(
      fragment.querySelector('input[type=text][aria-label="% normal size"]'),
    ).not.toBeNull();
    expect(
      fragment.querySelector('button[aria-label=Increase]'),
    ).not.toBeNull();
    expect(
      fragment.querySelector('button[aria-label=Decrease]'),
    ).not.toBeNull();
  });
  it('step=0.25 keeps decimals (the trial margin spinners), freeText keeps "Auto" (First page number)', () => {
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    let value = 0.75;
    act(() =>
      root.render(
        React.createElement(TrialSpinner, {
          ariaLabel: 'Top:',
          step: 0.25,
          value,
          onChange: (v) => {
            value = v;
          },
        }),
      ),
    );
    act(() => {
      (
        container.querySelector('[aria-label="Increase"]') as HTMLElement
      ).click();
    });
    expect(value).toBe(1);
    act(() => root.unmount());
    const texts: string[] = [];
    const c2 = document.createElement('div');
    document.body.append(c2);
    const r2 = createRoot(c2);
    act(() =>
      r2.render(
        React.createElement(TrialSpinner, {
          ariaLabel: 'First page number:',
          value: 1,
          freeText: { text: 'Auto', onText: (t) => texts.push(t) },
          onChange: () => undefined,
        }),
      ),
    );
    expect((c2.querySelector('input') as HTMLInputElement).value).toBe('Auto');
    act(() => {
      (c2.querySelector('[aria-label="Increase"]') as HTMLElement).click();
    });
    expect(texts[texts.length - 1]).toBe('2');
    act(() => r2.unmount());
    c2.remove();
    container.remove();
  });
});

describe('dark theme and dialog control behaviour', () => {
  it('the dark dialog close action cancels its template', () => {
    const designer = fakeDesigner({ title: 'Dark', content: [] });
    const root = createRoot(host);
    roots.push(root);
    act(() =>
      root.render(
        React.createElement(
          ConfigProvider,
          { theme: { algorithm: theme.darkAlgorithm } },
          React.createElement(DialogHost, { designer }),
        ),
      ),
    );
    const close = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Close"]',
    )!;
    act(() => close.click());
    expect(designer.closeDialog).toHaveBeenCalledExactlyOnceWith(
      't152Dialog',
      false,
    );
  });
  it('radio choice remains operable under the dark theme', () => {
    const change = vi.fn();
    const root = createRoot(host);
    roots.push(root);
    act(() =>
      root.render(
        React.createElement(
          ConfigProvider,
          { theme: { algorithm: theme.darkAlgorithm } },
          React.createElement(CustomRadio, {
            label: 'Choice',
            checked: false,
            onChange: change,
          }),
        ),
      ),
    );
    const radio = host.querySelector<HTMLInputElement>(
      'input[aria-label="Choice"]',
    )!;
    act(() => radio.click());
    expect(change).toHaveBeenCalledOnce();
  });
  it('text and numeric editors preserve their bindings', () => {
    const designer = fakeDesigner(
      {
        title: 'Editors',
        content: [
          {
            type: 'TextEditor',
            bindingPath: 'password',
            placeholder: 'Password',
          },
          { type: 'NumberEditor', bindingPath: 'size' },
        ],
      },
      { password: 'initial', size: 5 },
    );
    mount(designer);
    const password = host.querySelector<HTMLInputElement>(
      'input[aria-label="Password"]',
    )!;
    const number = host.querySelector<HTMLInputElement>(
      'input[type="number"]',
    )!;
    expect(password.type).toBe('password');
    expect(password.value).toBe('initial');
    expect(document.activeElement).toBe(password);
    expect(number.value).toBe('5');
    const setValue = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!;
    act(() => {
      setValue.call(password, 'edited');
      password.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(designer.dialog.data.password).toBe('edited');
    act(() => {
      setValue.call(number, '12.5');
      number.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(designer.dialog.data.size).toBe(12.5);
    act(() => {
      setValue.call(number, '');
      number.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(designer.dialog.data.size).toBe(0);
  });
  it('selecting a named list row updates the template binding', () => {
    const designer = fakeDesigner(
      {
        title: 'List',
        content: [
          {
            type: 'List',
            bindingPath: 'choice',
            items: [
              { text: 'First', value: 'a' },
              { text: 'Second', value: 'b' },
            ],
          },
        ],
      },
      { choice: 'a' },
    );
    mount(designer);
    const option = Array.from(
      host.querySelectorAll<HTMLElement>('[role="option"]'),
    ).find((row) => row.textContent === 'Second')!;
    act(() => option.click());
    expect(designer.dialog.data.choice).toBe('b');
  });
  it('the parked clipboard textareas compute WHITE with a 1px #767676 border (trial, both themes)', () => {
    expect(
      ruleFor('.gc-cf-manager-editor, .gc-parked-clipboard-editor'),
    ).toContain('border: 1px solid #767676');
    expect(
      ruleFor('.gc-cf-manager-editor, .gc-parked-clipboard-editor'),
    ).toContain('background: #ffffff');
    const html = renderToStaticMarkup(
      React.createElement(ParkedClipboardEditors, { second: true }),
    );
    expect((html.match(/<textarea/g) ?? []).length).toBe(2);
  });
});

describe('Alt accelerators: the official dialog react to NONE', () => {
  it('no dialog label is underlined and Alt+letter matches (batt alt group: official underlined=[] reactions={} everywhere; ours equals it — pin: we add no accessKey anywhere)', () => {
    for (const file of [
      'DialogHost.tsx',
      'extra-templates.ts',
      'templates.ts',
      'ConditionalFormattingDialogs.tsx',
      'InsertDialogs.tsx',
      'DataDialogs.tsx',
      'FindDialog.tsx',
    ]) {
      const src = fs.readFileSync(
        resolve(process.cwd(), 'lib/dialogs', file),
        'utf8',
      );
      expect(src, file).not.toMatch(/accessKey/);
    }
    expect(one).not.toMatch(/text-decoration[^};]*underline[^}]*label/);
  });
});

describe('CF New Formatting Rule (rework to the trial layout)', () => {
  it('the rule dialog has a consistent token-based width across rule types and an accessible title', () => {
    const name = 'newFormattingRuleDialogTemplate';
    const layout = ruleFor(`.gc-dialog-template-body[data-template="${name}"]`);
    expect(layout).toContain(
      'width: calc(var(--sjs-dialog-control-height) * 19)',
    );
    expect(layout).toContain('height: auto; min-height: 0');
    const designer = fakeDesigner(
      {
        templateName: name,
        title: 'New Formatting Rule',
        modal: true,
        content: [{ type: 'NewFormattingRuleEditor' }],
        buttons: [],
      },
      { type: 0 },
      name,
    );
    mount(designer);
    const dialog = host.querySelector('[role=dialog]')!;
    expect(dialog).not.toBeNull();
    expect(
      document.getElementById(dialog.getAttribute('aria-labelledby') ?? '')
        ?.textContent,
    ).toBe('New Formatting Rule');
    expect(
      dialog.querySelector('[role=listbox]')?.getAttribute('aria-label'),
    ).toBe('Select a Rule Type:');
  });
  it('clicking a rule-type row BLURS to BODY (battery types[*].initialFocus official {"tag":"BODY"})', () => {
    const designer: any = {
      resources: {},
      editConditionalRuleStyle: () => undefined,
    };
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    const updates: any[] = [];
    act(() =>
      root.render(
        React.createElement(NewFormattingRuleBody, {
          designer,
          data: { type: 0 },
          update: (p: string, v: unknown) => updates.push([p, v]),
        } as any),
      ),
    );
    const rows = [
      ...container.querySelectorAll('[role=option]'),
    ] as HTMLElement[];
    act(() => {
      rows[1]!.focus();
      expect(document.activeElement).toBe(rows[1]);
    });
    act(() => {
      rows[1]!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(updates).toEqual([['type', 1]]);
    expect(document.activeElement).toBe(document.body);
    act(() => root.unmount());
    container.remove();
  });
  it('the description field opens with the plain type-name text line (domp cfDefault: no legend fieldset)', () => {
    const designer: any = {
      resources: {},
      editConditionalRuleStyle: () => undefined,
    };
    const html = renderToStaticMarkup(
      React.createElement(NewFormattingRuleBody, {
        designer,
        data: { type: 4 },
        update: () => undefined,
      } as any),
    );
    expect(html).toContain('gc-cf-editor-typename');
    expect(html).toContain('Format only unique or duplicate values');
    expect(html).not.toContain('gc-cf-rule-group');
  });
  it('the state editor has BOTH trial combos (aria direction + state); the rank editor the TrialSpinner + role=checkbox', () => {
    const designer: any = {
      resources: {},
      editConditionalRuleStyle: () => undefined,
    };
    const s6 = renderToStaticMarkup(
      React.createElement(NewFormattingRuleBody, {
        designer,
        data: { type: 6 },
        update: () => undefined,
      } as any),
    );
    expect(s6).toContain('aria-label="direction"');
    expect(s6).toContain('aria-label="state"');
    const s2 = renderToStaticMarkup(
      React.createElement(NewFormattingRuleBody, {
        designer,
        data: { type: 2 },
        update: () => undefined,
      } as any),
    );
    expect(s2).toContain('aria-label="rank"');
    expect(s2).toContain('% of selected range');
    expect(s2).toContain('aria-label="Increase"');
  });
});

describe('CF Rules Manager details (batt cfManager)', () => {
  it('the filter combo aria ends with the label INCLUDING the trailing space and the field is not a Tab stop', () => {
    const designer: any = {
      resources: {},
      refreshConditionalRuleManager: () => undefined,
      getWorkbook: () => ({
        getActiveSheet: () => ({ name: () => 'Sheet1' }),
        getSheetCount: () => 1,
        getSheet: (i: number) => ({ name: () => 'Sheet' + (i + 1) }),
      }),
    };
    const html = renderToStaticMarkup(
      React.createElement(RuleManagerBody, {
        designer,
        data: { rules: [], selected: -1 },
        update: () => undefined,
      } as any),
    );
    expect(html).toContain('aria-label="Show formatting rules for: "');
    expect(html).toMatch(/role="combobox"[^>]*tabindex="-1"/);
  });
  it('toolbar exposes five named actions without the legacy pressed colours', () => {
    const designer: any = {
      resources: {},
      refreshConditionalRuleManager: () => undefined,
      getWorkbook: () => ({
        getActiveSheet: () => ({ name: () => 'Sheet1' }),
        getSheetCount: () => 1,
        getSheet: (i: number) => ({ name: () => 'Sheet' + (i + 1) }),
      }),
    };
    const html = renderToStaticMarkup(
      React.createElement(RuleManagerBody, {
        designer,
        data: { rules: [], selected: -1 },
        update: () => undefined,
      } as any),
    );
    expect((html.match(/data-cf-act="/g) ?? []).length).toBe(5);
    for (const caption of [
      'New Rule...',
      'Edit Rule...',
      'Delete Rule',
      'Move Up',
      'Move Down',
    ])
      expect(html).toContain(caption);
  });
});

describe('Page Setup controls and remaining layout', () => {
  const ctx: any = {
    designer: {
      print: () => undefined,
      getWorkbook: () => ({
        getActiveSheet: () => ({ getSelections: () => [] }),
      }),
      showCustomHeaderFooter: () => undefined,
    },
  };
  it('orientation: named radio group with Portrait and Landscape choices', () => {
    const html = renderToStaticMarkup(
      React.createElement(PageSetupPage, {
        data: { draft: {} },
        ctx,
        update: () => undefined,
      } as any),
    );
    expect(html).toMatch(/role="radiogroup"[^>]*gc-radio-group/);
    expect((html.match(/name="gc-ps-orientation"/g) ?? []).length).toBe(2);
    expect(html).toMatch(/<input[^>]*aria-label="Portrait"[^>]*checked/);
    const names = new Set(
      [...html.matchAll(/name="([^"]+)"/g)].map((m) => m[1]),
    );
    expect([...names].some((n) => n.includes('orientation'))).toBe(true);
    expect(html).toContain('aria-label="Portrait"');
    expect(html).toContain('aria-label="Landscape"');
  });
  it('scaling/paper/quality/first-page retain accessible names', () => {
    const html = renderToStaticMarkup(
      React.createElement(PageSetupPage, {
        data: { draft: {} },
        ctx,
        update: () => undefined,
      } as any),
    );
    for (const label of [
      '% normal size',
      'page wide',
      'tall',
      'Print quality:',
      'First page number:',
    ])
      expect(html).toContain(`aria-label="${label}"`);
    expect((html.match(/aria-label="Increase"/g) ?? []).length).toBe(5);
    expect((html.match(/aria-label="Decrease"/g) ?? []).length).toBe(5);
    expect(html).not.toContain('type="number"'); // no input:number fields left (only-ours keys)
  });
  it('Margins: six fields Top/Header/Left/Right/Bottom/Footer; Sheet: input and picker named by their row', () => {
    const m = renderToStaticMarkup(
      React.createElement(PageMargins, {
        data: { draft: { margins: { top: 0.75 } } },
        ctx,
        update: () => undefined,
      } as any),
    );
    for (const label of [
      'Top:',
      'Header:',
      'Left:',
      'Right:',
      'Bottom:',
      'Footer:',
    ])
      expect(m).toContain(`aria-label="${label}"`);
    const s = renderToStaticMarkup(
      React.createElement(PageSheetTab, {
        data: { draft: {} },
        ctx,
        update: () => undefined,
      } as any),
    );
    for (const label of [
      'Print area:',
      'Rows to repeat at top:',
      'Columns to repeat at left:',
    ]) {
      expect(s).toContain(`aria-label="${label}"`); // input AND picker share the row name (battery keys both)
      expect(s.match(new RegExp(`aria-label="${label}"`, 'g'))).toHaveLength(2);
    }
  });
  it('Page Setup tabs size to content and expose the named tabs and active panel', () => {
    expect(ruleFor('.gc-page-setup-tabs')).toContain('height: auto');
    expect(ruleFor('.gc-page-setup-tabs')).not.toContain('position: absolute');
    mount(
      fakeDesigner(
        {
          templateName: 'pageSetupDialog',
          title: 'Page Setup',
          modal: true,
          content: [
            {
              type: 'TabControl',
              className: 'gc-page-setup-tabs',
              items: [
                {
                  key: 'page',
                  text: 'Page',
                  children: [{ type: 'PageSetupPage' }],
                },
                {
                  key: 'margins',
                  text: 'Margins',
                  children: [{ type: 'PageMargins' }],
                },
              ],
            },
          ],
          buttons: [],
        },
        { draft: {} },
        'pageSetupDialog',
      ),
    );
    const tabs = host.querySelector('[role=tablist]')!;
    expect(tabs).not.toBeNull();
    expect(
      [...tabs.querySelectorAll('[role=tab]')].map((tab) => tab.textContent),
    ).toEqual(['Page', 'Margins']);
    expect(
      host.querySelector('[role=tabpanel] input[aria-label="Portrait"]'),
    ).not.toBeNull();
    act(() => tabs.querySelectorAll<HTMLElement>('[role=tab]')[1]!.click());
    expect(
      host.querySelector('[role=tabpanel] input[aria-label="Top:"]'),
    ).not.toBeNull();
  });
});
