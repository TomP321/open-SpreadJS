// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import { CellTypeSettingBody } from '../lib/dialogs/CellTypeSettingDialogs.tsx';
import { FormulaSparklineBody } from '../lib/dialogs/FormulaSparklineDialogs.tsx';
import { GoToBody, SeriesBody } from '../lib/dialogs/GoToDialogs.tsx';
import { T } from '../lib/dialogs/t.ts';
import { englishResources } from '../lib/resources.ts';
import { stubCanvas2d } from './canvas-stub.js';

stubCanvas2d();
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let host: HTMLElement;
let root: Root;
let designer: Designer;

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  const workbook = new GC.Spread.Sheets.Workbook();
  workbook.getActiveSheet().setSelection(1, 2, 3, 2);
  designer = Object.assign(Object.create(Designer.prototype), {
    gc: GC,
    resources: englishResources,
    getWorkbook: () => workbook,
  });
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const field = (label: string): HTMLInputElement =>
  host.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`)!;

const typeValue = (editor: HTMLInputElement, value: string): void => {
  act(() => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!.call(editor, value);
    editor.dispatchEvent(new Event('input', { bubbles: true }));
  });
};

describe('specialized dialog text and range editors', () => {
  it('keeps Sparkline argument order, raw formula tokens and range bindings', () => {
    const update = vi.fn();
    act(() =>
      root.render(
        createElement(FormulaSparklineBody, {
          designer,
          data: {
            sparklineFunction: 'MONTHSPARKLINE',
            fields: { year: '2026' },
            locationRange: 'A1',
          },
          update,
        }),
      ),
    );
    const inputs = Array.from(host.querySelectorAll('input'), (input) =>
      input.getAttribute('aria-label'),
    );
    expect(inputs).toEqual(['Year', 'Month', 'Data Range', 'Location Range']);
    expect(field('Year').value).toBe('2026');
    expect(field('Month').value).toBe('1');
    expect(field('Location Range').value).toBe('A1');
    for (const input of host.querySelectorAll('input'))
      expect(input.tabIndex).toBe(0);
    typeValue(field('Month'), 'A2+1');
    expect(update).toHaveBeenLastCalledWith('fields.month', 'A2+1');
    typeValue(field('Location Range'), '$F$5');
    expect(update).toHaveBeenLastCalledWith('locationRange', '$F$5');
    const pickers = host.querySelectorAll('button');
    expect(pickers).toHaveLength(2);
    act(() => pickers[0].click());
    expect(update).toHaveBeenLastCalledWith('fields.data', 'C2:D4');
    act(() => pickers[1].click());
    expect(update).toHaveBeenLastCalledWith('locationRange', 'C2:D4');
  });

  it('keeps Cell Type text and numeric settings as strings and excludes metadata', () => {
    const update = vi.fn();
    act(() =>
      root.render(
        createElement(CellTypeSettingBody, {
          designer,
          data: {
            dialogTitle: 'Button',
            cellTypeCommand: 'button',
            caption: 'Send',
            spacing: 4,
            tooltip: '',
          },
          update,
        }),
      ),
    );
    expect(
      Array.from(host.querySelectorAll('input'), (input) =>
        input.getAttribute('aria-label'),
      ),
    ).toEqual(['Caption', 'Spacing', 'Tooltip']);
    expect(field('Caption').value).toBe('Send');
    expect(field('Spacing').value).toBe('4');
    expect(field('Tooltip').value).toBe('');
    typeValue(field('Caption'), 'Apply');
    expect(update).toHaveBeenLastCalledWith('caption', 'Apply');
    typeValue(field('Spacing'), '');
    expect(update).toHaveBeenLastCalledWith('spacing', '');
  });
});

describe('Go To and Series text editors', () => {
  it('preserves Go To selection, reference binding and autofocus', () => {
    const update = vi.fn();
    const names = ['Budget', 'Totals'];
    const render = (reference: string) =>
      act(() =>
        root.render(
          createElement(GoToBody, {
            designer,
            data: { names, reference },
            update,
          }),
        ),
      );
    render('A1');
    const editor = field(T('reference', 'Reference:'));
    expect(editor.value).toBe('A1');
    expect(editor.tabIndex).toBe(0);
    expect(document.activeElement).toBe(editor);
    typeValue(editor, '$B$2:$D$5');
    expect(update).toHaveBeenLastCalledWith('reference', '$B$2:$D$5');
    const options = host.querySelectorAll<HTMLElement>('[role="option"]');
    expect(Array.from(options, (option) => option.textContent)).toEqual(names);
    act(() => options[1].click());
    expect(update).toHaveBeenLastCalledWith('reference', 'Totals');
    expect(options[1].getAttribute('aria-selected')).toBe('true');
    render('Totals');
    expect(editor.value).toBe('Totals');
    typeValue(editor, '');
    expect(update).toHaveBeenLastCalledWith('reference', '');
  });

  it('preserves Series step and stop order, raw values and Trend disabling', () => {
    const update = vi.fn();
    const render = (trend: boolean) =>
      act(() =>
        root.render(
          createElement(SeriesBody, {
            designer,
            data: { type: 'linear', step: 2, stop: '', trend },
            update,
          }),
        ),
      );
    render(false);
    const step = field(T('stepValue', 'Step Value'));
    const stop = field(T('stopValue', 'Stop Value'));
    expect(
      Array.from(host.querySelectorAll('input[type="text"]'), (input) =>
        input.getAttribute('aria-label'),
      ),
    ).toEqual([T('stepValue', 'Step Value'), T('stopValue', 'Stop Value')]);
    expect(step.value).toBe('2');
    expect(stop.value).toBe('');
    expect(step.disabled).toBe(false);
    expect(stop.disabled).toBe(false);
    expect(step.tabIndex).toBe(0);
    expect(stop.tabIndex).toBe(0);
    act(() => step.focus());
    expect(document.activeElement).toBe(step);
    typeValue(step, '-0.25');
    expect(update).toHaveBeenLastCalledWith('step', '-0.25');
    typeValue(stop, '1e3');
    expect(update).toHaveBeenLastCalledWith('stop', '1e3');
    typeValue(step, '');
    expect(update).toHaveBeenLastCalledWith('step', '');

    act(() =>
      host
        .querySelector<HTMLInputElement>(
          'input[type="checkbox"][aria-label="Trend"]',
        )!
        .click(),
    );
    expect(update).toHaveBeenLastCalledWith('trend', true);
    render(true);
    expect(step.disabled).toBe(true);
    expect(stop.disabled).toBe(true);
    expect(step.value).toBe('2');
    expect(stop.value).toBe('');
    render(false);
    expect(step.disabled).toBe(false);
    expect(stop.disabled).toBe(false);
  });
});
