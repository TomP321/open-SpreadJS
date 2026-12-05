// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import {
  emptyTableElementStyle,
  NewPivotStyleBody,
  NewTableStyleBody,
  PIVOT_STYLE_ELEMENTS,
  TABLE_STYLE_ELEMENTS,
} from '../lib/dialogs/TableStyleDialogs.tsx';
import { uiKey } from '../lib/resolve.ts';
import { T } from '../lib/dialogs/t.ts';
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

describe('style dialog name and element actions', () => {
  it.each([
    {
      name: 'table',
      Body: NewTableStyleBody,
      secondElement: 'firstColumnStripStyle',
    },
    {
      name: 'pivot',
      Body: NewPivotStyleBody,
      secondElement: 'reportFilterLabelsStyle',
    },
  ])(
    'preserves name binding and selected element actions for $name style',
    ({ name, Body, secondElement }) => {
      const edit = vi.fn();
      const clear = vi.fn();
      const update = vi.fn();
      const otherEdit = vi.fn();
      const otherClear = vi.fn();
      const designer: Designer = Object.assign(
        Object.create(Designer.prototype),
        {
          editTableStyleElement: name === 'table' ? edit : otherEdit,
          clearTableStyleElement: name === 'table' ? clear : otherClear,
          editPivotStyleElement: name === 'pivot' ? edit : otherEdit,
          clearPivotStyleElement: name === 'pivot' ? clear : otherClear,
        },
      );
      const render = (element: number) =>
        act(() =>
          root.render(
            createElement(Body, {
              designer,
              data: { name: 'Custom style', element },
              update,
            }),
          ),
        );
      render(0);
      const label = Array.from(host.querySelectorAll('label')).find(
        (entry) => entry.textContent === T('name2', 'Name:'),
      )!;
      const editor = label.control;
      expect(editor).toBeInstanceOf(HTMLInputElement);
      if (!(editor instanceof HTMLInputElement))
        throw new Error('Expected named text editor');
      expect(editor.id).toBe(`gc-${name}-style-name-input`);
      expect(editor.value).toBe('Custom style');
      expect(editor.tabIndex).toBe(0);
      act(() => editor.focus());
      expect(document.activeElement).toBe(editor);
      act(() => {
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'value',
        )!.set!.call(editor, 'My style');
        editor.dispatchEvent(new Event('input', { bubbles: true }));
      });
      expect(update).toHaveBeenLastCalledWith('name', 'My style');

      const button = (text: string) =>
        Array.from(host.querySelectorAll('button')).find(
          (entry) => entry.textContent === text,
        )!;
      const format = button(T('format3', 'Format'));
      const reset = button(T('clear', 'Clear'));
      expect(format.tabIndex).toBe(0);
      expect(reset.tabIndex).toBe(0);
      act(() => format.click());
      expect(edit).toHaveBeenLastCalledWith('wholeTableStyle');
      act(() => reset.click());
      expect(clear).toHaveBeenLastCalledWith('wholeTableStyle');

      act(() =>
        host.querySelectorAll<HTMLElement>('[role="option"]')[1].click(),
      );
      expect(update).toHaveBeenLastCalledWith('element', 1);
      render(1);
      act(() => button(T('format3', 'Format')).click());
      expect(edit).toHaveBeenLastCalledWith(secondElement);
      act(() => button(T('clear', 'Clear')).click());
      expect(clear).toHaveBeenLastCalledWith(secondElement);
      expect(otherEdit).not.toHaveBeenCalled();
      expect(otherClear).not.toHaveBeenCalled();
    },
  );
});

describe('style dialog element lists', () => {
  it.each([
    {
      Body: NewTableStyleBody,
      elements: TABLE_STYLE_ELEMENTS,
      label: T('tableElement', 'Table Element:'),
      count: 13,
    },
    {
      Body: NewPivotStyleBody,
      elements: PIVOT_STYLE_ELEMENTS,
      label: T('pivotTableElement', 'Pivot Table Element:'),
      count: 25,
    },
  ])(
    'keeps all $count elements selectable in the $label list',
    ({ Body, elements, label, count }) => {
      const update = vi.fn();
      const designer: Designer = Object.create(Designer.prototype);
      const styles = { [elements[2].key]: emptyTableElementStyle() };
      const render = (element: number) =>
        act(() =>
          root.render(
            createElement(Body, {
              designer,
              data: { element, styles },
              update,
            }),
          ),
        );
      render(0);

      const list = host.querySelector('[role="listbox"]')!;
      expect(list.getAttribute('aria-label')).toBe(label);
      const options = () =>
        Array.from(list.querySelectorAll<HTMLElement>('[role="option"]'));
      expect(options()).toHaveLength(count);
      expect(options().map((option) => option.dataset.value)).toEqual(
        elements.map((element) => element.key),
      );
      expect(options().map((option) => option.textContent)).toEqual(
        elements.map(
          (element) => T(uiKey(element.label), element.label) || element.label,
        ),
      );
      expect(
        options().filter(
          (option) => option.getAttribute('aria-selected') === 'true',
        ),
      ).toEqual([options()[0]]);
      expect(options().every((option) => option.tabIndex === -1)).toBe(true);
      expect(options()[2].querySelector('strong')?.textContent).toBe(
        options()[2].textContent,
      );
      expect(options()[0].querySelector('strong')).toBeNull();

      act(() => options()[count - 1].click());
      expect(update).toHaveBeenLastCalledWith('element', count - 1);
      render(count - 1);
      expect(
        options().filter(
          (option) => option.getAttribute('aria-selected') === 'true',
        ),
      ).toEqual([options()[count - 1]]);
      expect(options()[2].querySelector('strong')).not.toBeNull();
    },
  );
});
