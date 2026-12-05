// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CommandControl, ConfigNode } from '../lib/ribbon/controls.tsx';
import { DesignerContext, useDesignerVersion } from '../lib/store.ts';
import type { DesignerApi } from '../lib/designer-api.ts';
import type { CommandState, ICommand } from '../lib/types.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const commands: Record<string, ICommand> = {
  copy: { commandName: 'copy', title: 'Copy', iconClass: 'ribbon-button-copy' },
  insertFunction: {
    commandName: 'insertFunction',
    title: 'Insert Function',
    text: 'Insert Function',
    bigButton: true,
  },
  find: { commandName: 'find', title: 'Find', text: 'Find' },
  fontWeight: {
    commandName: 'fontWeight',
    title: 'Bold',
    iconClass: 'ribbon-button-bold',
    type: 'checkbox',
  },
  gridlines: {
    commandName: 'gridlines',
    title: 'Gridlines',
    text: 'Gridlines',
    type: 'checkbox',
  },
  formatPainter: {
    commandName: 'formatPainter',
    title: 'Format Painter',
    iconClass: 'ribbon-button-formatpainter',
    type: 'dbclickCheckbox',
  },
  heading: { commandName: 'heading', text: 'Heading:', type: 'label' },
  shapeStyle1: {
    commandName: 'shapeStyle1',
    title: 'Shape Style 1',
    iconClass: 'ribbon-shape-style-1',
  },
};

function fixture() {
  let version = 0;
  const listeners = new Set<() => void>();
  const states: Record<string, CommandState> = {};
  const invalidate = vi.fn(() => {
    version++;
    listeners.forEach((listener) => listener());
  });
  return {
    resources: {},
    states,
    getCommand: (name: string) => commands[name],
    getCommandState: (name: string) => states[name] ?? {},
    executeCommand: vi.fn(
      (name: string, _property: string, value?: unknown) => {
        if (typeof value === 'boolean')
          states[name] = { ...states[name], checked: value };
      },
    ),
    invalidate,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getVersion: () => version,
  };
}

describe('Ant Design direct ribbon controls', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let designer: ReturnType<typeof fixture>;
  const button = (label: string): HTMLButtonElement =>
    host.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    designer = fixture();
    const Surface = (): React.ReactElement => {
      useDesignerVersion();
      return React.createElement(
        React.Fragment,
        null,
        ...Object.keys(commands).map((name) =>
          React.createElement(ConfigNode, { key: name, node: name }),
        ),
        React.createElement(CommandControl, {
          key: 'missing',
          name: 'missing',
        }),
      );
    };
    // The fixture implements the members read by direct ribbon controls.
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as unknown as DesignerApi },
          React.createElement(Surface),
        ),
      ),
    );
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it('dispatches icon-only, horizontal and large buttons with the original command ids', () => {
    for (const [label, name] of [
      ['Copy', 'copy'],
      ['Find', 'find'],
      ['Insert Function', 'insertFunction'],
    ]) {
      const control = button(label);
      expect(control.dataset.command).toBe(`ribbon.${name}`);
      expect(control.disabled).toBe(false);
      act(() => control.click());
      expect(designer.executeCommand).toHaveBeenLastCalledWith(name, name);
    }
    expect(designer.executeCommand).toHaveBeenCalledTimes(3);
    expect(designer.invalidate).toHaveBeenCalledTimes(3);
    expect(button('Insert Function').textContent).toContain('Insert Function');
  });

  it('updates icon toggles and real checkboxes with the inverse checked value', () => {
    for (const [label, name] of [
      ['Bold', 'fontWeight'],
      ['Format Painter', 'formatPainter'],
    ]) {
      expect(button(label).getAttribute('role')).toBe('checkbox');
      expect(button(label).getAttribute('aria-checked')).toBe('false');
      act(() => button(label).click());
      expect(designer.executeCommand).toHaveBeenLastCalledWith(
        name,
        name,
        true,
      );
      expect(button(label).getAttribute('aria-checked')).toBe('true');
      act(() => button(label).click());
      expect(designer.executeCommand).toHaveBeenLastCalledWith(
        name,
        name,
        false,
      );
      expect(button(label).getAttribute('aria-checked')).toBe('false');
    }
    const checkbox = host.querySelector<HTMLInputElement>(
      'input[type="checkbox"][aria-label="Gridlines"]',
    )!;
    expect(checkbox.dataset.command).toBe('ribbon.gridlines');
    expect(checkbox.checked).toBe(false);
    act(() => checkbox.click());
    expect(designer.executeCommand).toHaveBeenLastCalledWith(
      'gridlines',
      'gridlines',
      true,
    );
    expect(checkbox.checked).toBe(true);
    act(() => checkbox.click());
    expect(designer.executeCommand).toHaveBeenLastCalledWith(
      'gridlines',
      'gridlines',
      false,
    );
    expect(checkbox.checked).toBe(false);
  });

  it('draws the Sheet Options style check box with its own glyph and exposes the state on the input that carries the command', () => {
    const checkbox = host.querySelector<HTMLInputElement>(
      'input[type="checkbox"][aria-label="Gridlines"]',
    )!;
    const row = checkbox.closest('label')!;
    expect(
      row.querySelector(
        '.gc-designer-ribbon-check-box-icon svg.ribbon-checkbox-unchecked',
      ),
    ).not.toBeNull();
    expect(checkbox.getAttribute('aria-checked')).toBe('false');
    act(() => checkbox.click());
    expect(
      row.querySelector(
        '.gc-designer-ribbon-check-box-icon svg.ribbon-checkbox-checked',
      ),
    ).not.toBeNull();
    expect(checkbox.getAttribute('aria-checked')).toBe('true');
    expect(row.textContent).toContain('Gridlines');
  });

  it('honours enabled, uiDisabled and visible state without dispatching disabled actions', () => {
    act(() => {
      designer.states.copy = { enabled: false };
      designer.states.fontWeight = { uiDisabled: true, checked: true };
      designer.states.gridlines = { enabled: false };
      designer.states.find = { visible: false };
      designer.invalidate();
    });
    expect(button('Copy').disabled).toBe(true);
    expect(button('Bold').disabled).toBe(true);
    expect(button('Bold').getAttribute('aria-checked')).toBe('true');
    const checkbox = host.querySelector<HTMLInputElement>(
      'input[aria-label="Gridlines"]',
    )!;
    expect(checkbox.disabled).toBe(true);
    expect(button('Find')).toBeNull();
    act(() => {
      button('Copy').click();
      button('Bold').click();
      checkbox.click();
    });
    expect(designer.executeCommand).not.toHaveBeenCalled();
  });

  it('renders a non-interactive label and preserves shape style command and disabled state', () => {
    const label = host.querySelector('[data-command="ribbon.heading"]')!;
    expect(label.textContent).toBe('Heading:');
    expect(label.querySelector('button, input')).toBeNull();
    expect(button('Shape Style 1').dataset.command).toBe('ribbon.shapeStyle1');
    act(() => button('Shape Style 1').click());
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'shapeStyle1',
      'shapeStyle1',
    );
    act(() => {
      designer.states.shapeStyle1 = { enabled: false };
      designer.invalidate();
    });
    expect(button('Shape Style 1').disabled).toBe(true);
    act(() => button('Shape Style 1').click());
    expect(designer.executeCommand).toHaveBeenCalledTimes(1);
  });
});
