// @vitest-environment jsdom
import { act, createElement, type FC } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import {
  NewFormattingRuleBody,
  RuleManagerBody,
  type RuleRow,
} from '../lib/dialogs/ConditionalFormattingDialogs.tsx';
import {
  CfQuickRuleBody,
  quickRuleData,
} from '../lib/dialogs/CfQuickRuleDialog.tsx';
import type { DialogData } from '../lib/designer-api.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let host: HTMLElement;
let root: Root;
let designer: Designer;
let data: DialogData;
const calls = {
  editConditionalRuleStyle: vi.fn(),
  pickConditionalQuickRuleStyle: vi.fn(),
  refreshConditionalRuleManager: vi.fn(),
  newConditionalRule: vi.fn(),
  editConditionalRule: vi.fn(),
  deleteConditionalRule: vi.fn(),
  moveConditionalRule: vi.fn(),
  toggleConditionalRuleStop: vi.fn(),
};
beforeEach(() => {
  vi.clearAllMocks();
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  designer = Object.assign(Object.create(Designer.prototype), calls, {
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

interface BodyProps {
  designer: Designer;
  data: DialogData;
  update: (path: string | undefined, value: unknown) => void;
}
function mount(Body: FC<BodyProps>, initial: DialogData): void {
  data = initial;
  const render = () =>
    root.render(createElement(Body, { designer, data, update }));
  const update = (path: string | undefined, value: unknown) => {
    if (!path) throw new Error('Missing draft binding');
    data = { ...data, [path]: value };
    render();
  };
  act(render);
}
function press(target: HTMLElement, key: string): void {
  act(() =>
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    ),
  );
}
function choose(label: string, option: string): void {
  const field = host.querySelector<HTMLElement>(
    `[role=combobox][aria-label="${label}"]`,
  )!;
  expect(field).not.toBeNull();
  press(field, 'ArrowDown');
  const list = document.getElementById(
    field.getAttribute('aria-controls') ?? '',
  );
  const item = [...list!.querySelectorAll<HTMLElement>('[role=option]')].find(
    (entry) => entry.textContent === option,
  );
  expect(item).toBeDefined();
  act(() => item!.click());
}
function edit(field: HTMLInputElement, value: string): void {
  act(() => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
function button(name: string): HTMLButtonElement {
  const result = [...host.querySelectorAll<HTMLButtonElement>('button')].find(
    (el) => (el.getAttribute('aria-label') ?? el.textContent) === name,
  );
  if (!result) throw new Error('Missing button: ' + name);
  return result;
}

describe('Ant Design conditional formatting dialogs', () => {
  it('switches rule types with selection following arrows and preserves rank binding', () => {
    mount(NewFormattingRuleBody, { type: 1, rank: '10', isPercent: false });
    const types = host.querySelectorAll<HTMLElement>('[role=option]');
    expect(types.length).toBe(7);
    act(() => types[1].focus());
    press(types[1], 'ArrowDown');
    expect(data.type).toBe(2);
    expect(document.activeElement).toBe(document.body);
    const rank = host.querySelector<HTMLInputElement>(
      'input[aria-label="rank"]',
    )!;
    edit(rank, '25');
    expect(data.rank).toBe('25');
    act(() => button('Increase').click());
    expect(data.rank).toBe('26');
    const percent = host.querySelector<HTMLInputElement>(
      'input[aria-label="% of selected range"]',
    )!;
    expect(percent.tabIndex).toBe(-1);
    press(percent, ' ');
    expect(data.isPercent).toBe(true);
  });
  it('retains the quick rule input pair and custom format action', () => {
    mount(CfQuickRuleBody, quickRuleData('between'));
    const fields = host.querySelectorAll<HTMLInputElement>(
      'input[aria-label="Between"]',
    );
    expect(fields.length).toBe(2);
    edit(fields[0], '12');
    edit(fields[1], '34');
    expect([data.value1, data.value2]).toEqual(['12', '34']);
    const combo = host.querySelector<HTMLElement>(
      '[role=combobox][aria-label=""]',
    )!;
    press(combo, 'ArrowDown');
    press(combo, 'End');
    press(combo, 'Enter');
    expect(calls.pickConditionalQuickRuleStyle).toHaveBeenCalledOnce();
    expect(data.preset).toBe(0);
  });
  it('stores the operator as a number and retains formula edits', () => {
    mount(NewFormattingRuleBody, {
      type: 1,
      operator: 6,
      value1: '',
      value2: '',
    });
    choose('operator', 'equal to');
    expect(data.operator).toBe(0);
    act(() => host.querySelectorAll<HTMLElement>('[role=option]')[5].click());
    edit(
      host.querySelector<HTMLInputElement>(
        'input[aria-label="New Formatting Rule"]',
      )!,
      '=A1>5',
    );
    expect(data.formula).toBe('=A1>5');
    act(() => button('Format...').click());
    expect(calls.editConditionalRuleStyle).toHaveBeenCalledOnce();
  });
  it('updates the color scale type, value and finite palette color independently', () => {
    mount(NewFormattingRuleBody, {
      type: 0,
      valueFormat: '2-Color Scale',
      minType: 1,
      minColor: '#ff0000',
      minValue: '0',
    });
    const cols = host.querySelectorAll<HTMLElement>('.gc-cf-scale-col');
    const combos = cols[0].querySelectorAll<HTMLElement>('[role=combobox]');
    press(combos[0], 'ArrowDown');
    press(combos[0], 'Home');
    press(combos[0], 'ArrowDown');
    press(combos[0], 'ArrowDown');
    press(combos[0], 'Enter');
    expect(data.minType).toBe(0);
    edit(cols[0].querySelector<HTMLInputElement>('input')!, '25');
    expect(data.minValue).toBe('25');
    press(combos[1], 'ArrowDown');
    press(combos[1], 'End');
    press(combos[1], 'Enter');
    expect(data.minColor).toBe('#000000');
  });
  it('opens the data bar color picker and keeps Escape local to the popup', () => {
    mount(NewFormattingRuleBody, {
      type: 0,
      valueFormat: 'Data Bar',
      barColor: '#638ec6',
    });
    const color = button('Bar color');
    act(() => color.click());
    expect(color.getAttribute('aria-expanded')).toBe('true');
    press(color, 'Escape');
    expect(color.getAttribute('aria-expanded')).toBe('false');
  });
  it('keeps highest priority first and maps manager actions to original indices', () => {
    const rule = (index: number): RuleRow => ({
      index,
      ruleType: 1,
      description: 'Rule ' + index,
      appliesTo: 'A1',
      stopIfTrue: false,
      kind: 'cellValue',
    });
    mount(RuleManagerBody, { rules: [rule(4), rule(7)], selected: -1 });
    expect(
      host.querySelector('table[aria-label="Conditional Formatting Rules"]'),
    ).not.toBeNull();
    const rows = host.querySelectorAll<HTMLTableRowElement>(
      'tbody tr[data-row-key]',
    );
    expect([...rows].map((row) => row.dataset.rowKey)).toEqual(['7', '4']);
    expect(rows[0].tabIndex).toBe(0);
    act(() => button('Edit Rule...').click());
    expect(calls.editConditionalRule).not.toHaveBeenCalled();
    act(() => rows[1].click());
    expect(data.selected).toBe(1);
    const stop = rows[0].querySelector<HTMLInputElement>(
      'input[type=checkbox]',
    )!;
    expect(stop.tabIndex).toBe(-1);
    act(() => stop.click());
    expect(calls.toggleConditionalRuleStop).toHaveBeenCalledWith(7, true);
    expect(data.selected).toBe(1);
    act(() => button('Move Up').click());
    expect(calls.moveConditionalRule).toHaveBeenCalledWith(4, 1);
    act(() => button('Delete Rule').click());
    expect(calls.deleteConditionalRule).toHaveBeenCalledWith(4);
  });
});
