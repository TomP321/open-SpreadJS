// @vitest-environment jsdom
/*
 * TASK 160 — every data validation value field (Source, Formula, the
 * between/single Minimum/Maximum/Value pairs) has an editor and a range
 * button. STD-04 uses Ant Design controls while preserving their accessible
 * names, field labels, values and bindings.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import { ValidationCriteria } from '../lib/dialogs/DialogHost.tsx';
import { englishResources } from '../lib/resources.ts';

function designer(): Designer {
  const wb = new GC.Spread.Sheets.Workbook();
  return Object.assign(Object.create(Designer.prototype), {
    gc: GC,
    getWorkbook: () => wb,
    invalidate: () => undefined,
    resources: englishResources,
  }) as Designer;
}

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let host: HTMLDivElement;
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

const render = (data: Record<string, unknown>) => {
  const update = vi.fn();
  act(() =>
    root.render(
      React.createElement(ValidationCriteria, {
        designer: designer(),
        data: { dialogTitle: 'Data Validation', ...data },
        update,
      }),
    ),
  );
  return update;
};

const editors = () =>
  Array.from(
    host.querySelectorAll<HTMLInputElement>(
      'input[type="text"][aria-label="Data Validation"]',
    ),
  );
const pickers = () =>
  Array.from(
    host.querySelectorAll<HTMLButtonElement>(
      'button[aria-label="Data Validation"]',
    ),
  );

describe('TASK 160: every DV value field is a range editor', () => {
  it('List Source: provides a named field and range button with the bound value', () => {
    const update = render({
      validationType: 'List',
      operator: 6,
      source: '$E$4:$E$5',
      ignoreBlank: true,
    });
    expect(host.textContent).toContain('Source:');
    expect(editors()).toHaveLength(1);
    expect(pickers()).toHaveLength(1);
    const editor = editors()[0]!;
    expect(editor.value).toBe('$E$4:$E$5');
    expect(editor.tabIndex).toBe(0);
    expect(pickers()[0]!.tabIndex).toBe(0);
    act(() => editor.focus());
    expect(document.activeElement).toBe(editor);
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )?.set?.call(editor, '$F$1:$F$3');
      editor.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(update).toHaveBeenCalledWith('source', '$F$1:$F$3');
    update.mockClear();
    act(() => pickers()[0]!.click());
    expect(update).not.toHaveBeenCalled();

    const ignoreBlank = host.querySelector<HTMLInputElement>(
      'input[type="checkbox"][aria-label="Ignore Blank"]',
    )!;
    const inCellDropdown = host.querySelector<HTMLInputElement>(
      'input[type="checkbox"][aria-label="In-cell dropdown"]',
    )!;
    expect(ignoreBlank.checked).toBe(true);
    expect(inCellDropdown.checked).toBe(true);
    expect(ignoreBlank.tabIndex).toBe(-1);
    expect(inCellDropdown.tabIndex).toBe(-1);
    act(() => ignoreBlank.click());
    expect(update).toHaveBeenCalledWith('ignoreBlank', false);
    act(() =>
      inCellDropdown.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: ' ',
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
    expect(update).toHaveBeenCalledWith('inCellDropdown', false);
  });

  it('the range input and picker carry the DIALOG TITLE as aria-label (trial probe, not the field label)', () => {
    render({ validationType: 'Whole number', operator: 6 });
    expect(
      host.querySelectorAll('[aria-label="Data Validation"]'),
    ).toHaveLength(4); // two fields x (input + button)
    expect(editors()).toHaveLength(2);
    expect(pickers()).toHaveLength(2);
  });

  it('the between pair, the single-value label and Custom Formula all use the widget', () => {
    for (const [data, labels] of [
      [{ validationType: 'Date', operator: 6 }, ['Start Date:', 'End Date:']],
      [{ validationType: 'Text length', operator: 2 }, ['Minimum:']],
      [{ validationType: 'Custom', operator: 6 }, ['Formula:']],
    ] satisfies [Record<string, unknown>, string[]][]) {
      render(data);
      expect(editors()).toHaveLength(labels.length);
      expect(pickers()).toHaveLength(labels.length);
      for (const label of labels) expect(host.textContent).toContain(label);
    }
    render({ validationType: 'Any value', operator: 6 });
    expect(editors()).toHaveLength(0);
    expect(pickers()).toHaveLength(0);
    expect(
      host.querySelector<HTMLInputElement>(
        'input[type="checkbox"][aria-label="Ignore Blank"]',
      )?.disabled,
    ).toBe(true);
    expect(
      host.querySelector(
        'input[type="checkbox"][aria-label="In-cell dropdown"]',
      ),
    ).toBeNull();
  });
});
