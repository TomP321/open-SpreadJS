// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import { GoToSpecialBody } from '../lib/dialogs/GoToDialogs.tsx';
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

function press(target: HTMLElement, key: string): boolean {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  });
  act(() => target.dispatchEvent(event));
  return event.defaultPrevented;
}

function mountSpecial() {
  const designer: Designer = Object.create(Designer.prototype);
  let data: Record<string, unknown> = { option: 'notes' };
  const update = vi.fn((path: string | undefined, value: unknown) => {
    if (!path) return;
    data = { ...data, [path]: value };
    root.render(createElement(GoToSpecialBody, { designer, data, update }));
  });
  act(() =>
    root.render(createElement(GoToSpecialBody, { designer, data, update })),
  );
  const groups = Array.from(
    host.querySelectorAll('[role="radiogroup"]'),
    (group) =>
      Array.from(
        group.querySelectorAll<HTMLInputElement>('input[type="radio"]'),
      ),
  );
  return { groups, update };
}

describe('Go To Special radio groups', () => {
  it('keeps six distinct named groups, their localized options, selection and native Tab stops', () => {
    const { groups, update } = mountSpecial();
    expect(
      groups.map((group) =>
        group.map((radio) => radio.getAttribute('aria-label')),
      ),
    ).toEqual([
      [
        T('notes', 'Notes'),
        T('constants', 'Constants'),
        T('formulas', 'Formulas'),
      ],
      [
        T('blanks', 'Blanks'),
        T('currentRegion', 'Current region'),
        T('currentArray', 'Current array'),
        T('objects', 'Objects'),
      ],
      [
        T('rowDifferences', 'Row differences'),
        T('columnDifferences', 'Column differences'),
        T('precedents', 'Precedents'),
        T('dependents', 'Dependents'),
      ],
      [T('directOnly', 'Direct only'), T('allLevels', 'All levels')],
      [
        T('lastCell', 'Last cell'),
        T('visibleCells', 'Visible cells only'),
        T('conditionalFormats', 'Conditional formats'),
        T('gotoDataValidation', 'Data validation'),
      ],
      [T('all', 'All'), T('same', 'Same')],
    ]);
    expect(new Set(groups.flat().map((radio) => radio.name)).size).toBe(6);
    for (const group of groups) {
      expect(
        group.every(
          (radio) =>
            radio.name && radio.name === group[0].name && radio.tabIndex === 0,
        ),
      ).toBe(true);
    }
    expect(groups.flat().filter((radio) => radio.checked)).toEqual([
      groups[0][0],
      groups[3][0],
      groups[5][0],
    ]);
    expect(groups[3].every((radio) => radio.disabled)).toBe(true);
    expect(groups[5].every((radio) => radio.disabled)).toBe(true);
    act(() => groups[3][1].click());
    act(() => groups[5][1].click());
    expect(update).not.toHaveBeenCalled();

    act(() => groups[0][0].focus());
    expect(press(groups[0][0], 'ArrowUp')).toBe(true);
    expect(document.activeElement).toBe(groups[0][2]);
    expect(update).toHaveBeenLastCalledWith('option', 'formulas');
    expect(press(groups[0][2], 'ArrowRight')).toBe(true);
    expect(document.activeElement).toBe(groups[0][0]);
    expect(update).toHaveBeenLastCalledWith('option', 'notes');
    expect(press(groups[1][0], ' ')).toBe(true);
    expect(update).toHaveBeenLastCalledWith('option', 'blanks');
    expect(groups[1][0].checked).toBe(true);
    expect(groups[0].every((radio) => !radio.checked)).toBe(true);
    expect(press(groups[1][0], 'Enter')).toBe(false);
    expect(update).toHaveBeenCalledTimes(3);
  });

  it('preserves the subordinate level bindings and availability when changing main choices', () => {
    const { groups, update } = mountSpecial();
    act(() => groups[2][3].closest('label')!.click());
    expect(update).toHaveBeenLastCalledWith('option', 'dependents');
    expect(groups[3].every((radio) => !radio.disabled)).toBe(true);
    expect(press(groups[3][0], 'ArrowLeft')).toBe(true);
    expect(document.activeElement).toBe(groups[3][1]);
    expect(update).toHaveBeenLastCalledWith('dependentsLevel', 'all');
    expect(groups[3][1].checked).toBe(true);
    act(() => groups[4][2].click());
    expect(update).toHaveBeenLastCalledWith('option', 'conditionalFormats');
    expect(groups[3].every((radio) => radio.disabled)).toBe(true);
    expect(groups[3][1].checked).toBe(true);
    expect(groups[5].every((radio) => !radio.disabled)).toBe(true);
    expect(press(groups[5][1], ' ')).toBe(true);
    expect(update).toHaveBeenLastCalledWith('formatLevel', 'same');
    act(() => groups[4][3].click());
    expect(update).toHaveBeenLastCalledWith('option', 'dataValidation');
    expect(groups[5][1].checked).toBe(true);
    expect(groups[5].every((radio) => !radio.disabled)).toBe(true);
    expect(update).toHaveBeenCalledTimes(5);
  });
});
