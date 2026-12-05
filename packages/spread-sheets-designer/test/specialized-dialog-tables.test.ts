// @vitest-environment jsdom
import { act, createElement, type FC } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import {
  CellStatesManagerBody,
  CreateCellStateBody,
} from '../lib/dialogs/CellStatesDialogs.tsx';
import { ChartCategoryList } from '../lib/dialogs/ChartCategoryList.tsx';
import { SeriesPlanTable } from '../lib/dialogs/SeriesPlanTable.tsx';
import {
  BuiltInFileIconsEditor,
  TabStyleEditor,
} from '../lib/dialogs/IconStyleEditors.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let host: HTMLElement;
let root: Root;
let designer: Designer;
const actions = {
  addCellState: vi.fn(),
  removeCellState: vi.fn(),
  pickCellStateRange: vi.fn(),
  editCellStateStyle: vi.fn(),
};
beforeEach(() => {
  vi.clearAllMocks();
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  designer = Object.assign(Object.create(Designer.prototype), actions, {
    resources: {},
  });
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

interface BodyProps {
  designer: Designer;
  data: Record<string, unknown>;
  update: (path: string | undefined, value: unknown) => void;
}
function mount(Body: FC<BodyProps>, initial: Record<string, unknown>) {
  let data = initial;
  const update = vi.fn((path: string | undefined, value: unknown) => {
    if (!path) throw new Error('Missing binding');
    data = { ...data, [path]: value };
    render();
  });
  const render = () =>
    root.render(createElement(Body, { designer, data, update }));
  act(render);
  return update;
}
function button(text: string): HTMLButtonElement {
  const element = [...host.querySelectorAll<HTMLButtonElement>('button')].find(
    (el) =>
      (el.getAttribute('aria-label') ?? el.textContent) === text ||
      el.textContent?.endsWith(text),
  );
  if (!element) throw new Error('Missing button: ' + text);
  return element;
}
function edit(label: string, value: string): void {
  const field = host.querySelector<HTMLInputElement>(
    `input[aria-label="${label}"]`,
  )!;
  expect(field).not.toBeNull();
  act(() => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
function choose(label: string, option: string): void {
  const field = host.querySelector<HTMLElement>(
    `[role=combobox][aria-label="${label}"]`,
  )!;
  expect(field).not.toBeNull();
  act(() =>
    field.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  const list = document.getElementById(
    field.getAttribute('aria-controls') ?? '',
  );
  const item = [...list!.querySelectorAll<HTMLElement>('[role=option]')].find(
    (entry) => entry.textContent === option,
  );
  expect(item).toBeDefined();
  act(() => item!.click());
}

describe('Ant Design specialized dialog tables', () => {
  it('selects Cell States rows and preserves the manager actions', () => {
    const update = mount(CellStatesManagerBody, {
      selected: -1,
      rows: [
        {
          row: 0,
          col: 1,
          rowCount: 2,
          colCount: 2,
          state: 1,
          style: { backColor: '#ff0000' },
        },
        { row: 3, col: 0, rowCount: 1, colCount: 1, state: 32, style: {} },
      ],
    });
    expect(
      host.querySelector('table[aria-label="Cell State list:"]'),
    ).not.toBeNull();
    const rows = host.querySelectorAll<HTMLElement>('tbody tr[aria-selected]');
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain('B1:C2');
    expect(rows[0].tabIndex).toBe(0);
    act(() => rows[1].click());
    expect(update).toHaveBeenLastCalledWith('selected', 1);
    expect(rows[1].getAttribute('aria-selected')).toBe('true');
    act(() => button('Add Cell States').click());
    act(() => button('Remove Cell State').click());
    expect(actions.addCellState).toHaveBeenCalledOnce();
    expect(actions.removeCellState).toHaveBeenCalledOnce();
  });
  it('retains the numeric cell-state type, range binding and picker/format callbacks', () => {
    const update = mount(CreateCellStateBody, { state: 1, range: 'A1' });
    choose('Select a cell state type', 'dirty');
    expect(update).toHaveBeenLastCalledWith('state', 64);
    edit('Range:', 'B2:C3');
    expect(update).toHaveBeenLastCalledWith('range', 'B2:C3');
    act(() => button('Range Picker').click());
    act(() => button('Format...').click());
    expect(actions.pickCellStateRange).toHaveBeenCalledOnce();
    expect(actions.editCellStateStyle).toHaveBeenCalledOnce();
  });
  it('preserves chart category Tab stops and arrow selection', () => {
    const select = vi.fn();
    act(() =>
      root.render(
        createElement(ChartCategoryList, {
          selected: 'Column',
          onSelect: select,
        }),
      ),
    );
    const options = host.querySelectorAll<HTMLElement>('[role=option]');
    expect(options).toHaveLength(13);
    expect(options[0].getAttribute('aria-selected')).toBe('true');
    expect(options[0].tabIndex).toBe(0);
    act(() => options[0].focus());
    act(() =>
      options[0].dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowDown',
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
    expect(select).toHaveBeenCalledWith('Line');
    expect(document.activeElement).toBe(options[1]);
  });
  it('keeps the Custom Combination series index, type name and numeric axis binding', () => {
    const update = vi.fn();
    act(() =>
      root.render(
        createElement(SeriesPlanTable, {
          series: [
            { name: 'North', chartType: 0, axisGroup: 0 },
            { name: 'South', chartType: 0, axisGroup: 1 },
          ],
          typeNameOf: () => 'columnClustered',
          displayName: (name) => name,
          update,
        }),
      ),
    );
    expect(
      host.querySelector('table[aria-label="Data series"]'),
    ).not.toBeNull();
    expect(host.querySelectorAll('tbody tr')).toHaveLength(2);
    choose('Chart type for South', 'Line');
    expect(update).toHaveBeenLastCalledWith('seriesType.1', 'line');
    const checkbox = host.querySelector<HTMLInputElement>(
      'input[aria-label="Secondary axis for North"]',
    )!;
    expect(checkbox.checked).toBe(false);
    act(() => checkbox.click());
    expect(update).toHaveBeenLastCalledWith('seriesAxis.0', 1);
  });
  it('keeps the icon option map and removes only the selected row', () => {
    const update = mount(BuiltInFileIconsEditor, {
      icons: { One: 'old', Two: 'two' },
    });
    edit('Icon image 1', 'new');
    expect(update).toHaveBeenLastCalledWith('icons', {
      One: 'new',
      Two: 'two',
    });
    act(() => button('Delete').click());
    expect(update).toHaveBeenLastCalledWith('icons', { Two: 'two' });
  });
  it('preserves other style properties when editing the tab state map', () => {
    const update = mount(TabStyleEditor, {
      styles: {
        normal: { backColor: 'red', foreColor: 'black', font: 'bold' },
      },
    });
    expect(host.querySelectorAll('tbody tr')).toHaveLength(3);
    edit('normal text colour', 'blue');
    expect(update).toHaveBeenLastCalledWith('styles', {
      normal: { backColor: 'red', foreColor: 'blue', font: 'bold' },
    });
  });
});
