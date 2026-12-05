// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import { SeriesBody } from '../lib/dialogs/GoToDialogs.tsx';
import { T } from '../lib/dialogs/t.ts';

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

const press = (target: HTMLElement, key: string): boolean => {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  });
  act(() => {
    target.dispatchEvent(event);
  });
  return event.defaultPrevented;
};

function mountSeries() {
  const designer: Designer = Object.create(Designer.prototype);
  let data: Record<string, unknown> = {
    seriesIn: 'columns',
    type: 'linear',
    unit: 'day',
    trend: false,
  };
  const update = vi.fn((path: string | undefined, value: unknown) => {
    if (!path) return;
    data = { ...data, [path]: value };
    root.render(createElement(SeriesBody, { designer, data, update }));
  });
  act(() => root.render(createElement(SeriesBody, { designer, data, update })));
  return update;
}

describe('Series choice controls', () => {
  it('preserves radio order, selected values, group-local arrow navigation and Date unit disabling', () => {
    const update = mountSeries();
    const radios = Array.from(
      host.querySelectorAll<HTMLInputElement>('input[type="radio"]'),
    );
    expect(radios.map((radio) => radio.getAttribute('aria-label'))).toEqual([
      T('rows', 'Rows'),
      T('columns', 'Columns'),
      T('linear', 'Linear'),
      T('growth', 'Growth'),
      T('date2', 'Date'),
      T('autoFill', 'AutoFill'),
      T('day', 'Day'),
      T('weekday', 'Weekday'),
      T('month', 'Month'),
      T('year', 'Year'),
    ]);
    expect(radios.filter((radio) => radio.checked)).toEqual([
      radios[1],
      radios[2],
      radios[6],
    ]);
    expect(radios.every((radio) => radio.tabIndex === 0 && !radio.name)).toBe(
      true,
    );
    expect(radios.slice(6).every((radio) => radio.disabled)).toBe(true);
    act(() => radios[7].click());
    expect(update).not.toHaveBeenCalled();

    act(() => radios[1].focus());
    expect(press(radios[1], 'ArrowDown')).toBe(true);
    expect(document.activeElement).toBe(radios[0]);
    expect(update).toHaveBeenLastCalledWith('seriesIn', 'rows');
    expect(radios[0].checked).toBe(true);
    expect(radios[1].checked).toBe(false);
    expect(press(radios[0], 'ArrowLeft')).toBe(true);
    expect(document.activeElement).toBe(radios[1]);
    expect(update).toHaveBeenLastCalledWith('seriesIn', 'columns');

    expect(press(radios[4], ' ')).toBe(true);
    expect(update).toHaveBeenLastCalledWith('type', 'date');
    expect(radios[4].checked).toBe(true);
    expect(radios.slice(6).every((radio) => !radio.disabled)).toBe(true);
    act(() => radios[6].focus());
    expect(press(radios[6], 'ArrowUp')).toBe(true);
    expect(document.activeElement).toBe(radios[9]);
    expect(update).toHaveBeenLastCalledWith('unit', 'year');
    expect(radios[9].checked).toBe(true);
    expect(press(radios[9], 'Enter')).toBe(false);
    act(() => radios[3].click());
    expect(update).toHaveBeenLastCalledWith('type', 'growth');
    expect(radios[9].checked).toBe(true);
    expect(radios.slice(6).every((radio) => radio.disabled)).toBe(true);
  });

  it('keeps Trend on a single row Tab stop with Space, Enter and click toggling', () => {
    const update = mountSeries();
    const checkbox = host.querySelector<HTMLInputElement>(
      'input[type="checkbox"]',
    )!;
    const row = checkbox.closest<HTMLElement>('[tabindex="0"]')!;
    expect(checkbox.getAttribute('aria-label')).toBe(T('trend', 'Trend'));
    expect(checkbox.tabIndex).toBe(-1);
    expect(checkbox.checked).toBe(false);
    act(() => row.focus());
    expect(document.activeElement).toBe(row);
    expect(press(row, ' ')).toBe(true);
    expect(update).toHaveBeenLastCalledWith('trend', true);
    expect(checkbox.checked).toBe(true);
    expect(press(row, 'Enter')).toBe(true);
    expect(update).toHaveBeenLastCalledWith('trend', false);
    expect(checkbox.checked).toBe(false);
    act(() => checkbox.click());
    expect(update).toHaveBeenLastCalledWith('trend', true);
    expect(checkbox.checked).toBe(true);
    expect(update).toHaveBeenCalledTimes(3);
  });
});
