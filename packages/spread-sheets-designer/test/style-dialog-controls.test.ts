// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import { NewPivotStyleBody, NewTableStyleBody } from '../lib/dialogs/TableStyleDialogs.tsx';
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
    { name: 'table', Body: NewTableStyleBody, secondElement: 'firstColumnStripStyle' },
    { name: 'pivot', Body: NewPivotStyleBody, secondElement: 'reportFilterLabelsStyle' },
  ])('preserves name binding and selected element actions for $name style', ({ name, Body, secondElement }) => {
    const edit = vi.fn();
    const clear = vi.fn();
    const update = vi.fn();
    const otherEdit = vi.fn();
    const otherClear = vi.fn();
    const designer: Designer = Object.assign(Object.create(Designer.prototype), {
      editTableStyleElement: name === 'table' ? edit : otherEdit,
      clearTableStyleElement: name === 'table' ? clear : otherClear,
      editPivotStyleElement: name === 'pivot' ? edit : otherEdit,
      clearPivotStyleElement: name === 'pivot' ? clear : otherClear,
    });
    const render = (element: number) => act(() => root.render(createElement(Body, {
      designer, data: { name: 'Custom style', element }, update,
    })));
    render(0);
    const label = Array.from(host.querySelectorAll('label')).find((entry) => entry.textContent === T('name2', 'Name:'))!;
    const editor = label.control;
    expect(editor).toBeInstanceOf(HTMLInputElement);
    if (!(editor instanceof HTMLInputElement)) throw new Error('Expected named text editor');
    expect(editor.id).toBe(`gc-${name}-style-name-input`);
    expect(editor.value).toBe('Custom style');
    expect(editor.tabIndex).toBe(0);
    act(() => editor.focus());
    expect(document.activeElement).toBe(editor);
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(editor, 'My style');
      editor.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(update).toHaveBeenLastCalledWith('name', 'My style');

    const button = (text: string) => Array.from(host.querySelectorAll('button')).find((entry) => entry.textContent === text)!;
    const format = button(T('format3', 'Format'));
    const reset = button(T('clear', 'Clear'));
    expect(format.tabIndex).toBe(0);
    expect(reset.tabIndex).toBe(0);
    act(() => format.click());
    expect(edit).toHaveBeenLastCalledWith('wholeTableStyle');
    act(() => reset.click());
    expect(clear).toHaveBeenLastCalledWith('wholeTableStyle');

    act(() => host.querySelectorAll<HTMLElement>('[role="option"]')[1].click());
    expect(update).toHaveBeenLastCalledWith('element', 1);
    render(1);
    act(() => button(T('format3', 'Format')).click());
    expect(edit).toHaveBeenLastCalledWith(secondElement);
    act(() => button(T('clear', 'Clear')).click());
    expect(clear).toHaveBeenLastCalledWith(secondElement);
    expect(otherEdit).not.toHaveBeenCalled();
    expect(otherClear).not.toHaveBeenCalled();
  });
});
