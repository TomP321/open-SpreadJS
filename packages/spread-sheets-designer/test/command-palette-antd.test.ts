// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CommandPalette } from '../lib/command-palette.tsx';
import { DesignerContext, useDesignerVersion } from '../lib/store.ts';
import type { DesignerApi } from '../lib/designer-api.ts';
import { englishResources } from '../lib/resources.ts';
import { builtinCommandSpecs } from '../lib/commands/index.ts';
import { searchDesignerCommands } from '../lib/designer-state.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

function fixture() {
  let version = 0;
  let open = true;
  const listeners = new Set<() => void>();
  const invalidate = (): void => {
    version++;
    listeners.forEach((listener) => listener());
  };
  const registry = {
    getCommand: () => builtinCommandSpecs,
    resources: englishResources,
  };
  return {
    resources: englishResources,
    recentCommands: ['copy', 'protectSheet'],
    searchCommands: vi.fn((query: string, limit?: number) =>
      // The search helper only reads the registry and resources.
      searchDesignerCommands(registry as unknown as DesignerApi, query, limit),
    ),
    executeSpecial: vi.fn(() => {
      open = false;
      invalidate();
    }),
    executeCommand: vi.fn(),
    openFind: vi.fn(),
    invalidate,
    get commandPaletteOpen() {
      return open;
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getVersion: () => version,
  };
}

describe('Ant Design command palette', () => {
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;
  let designer: ReturnType<typeof fixture>;
  const search = (): HTMLInputElement =>
    host.querySelector<HTMLInputElement>(
      'input[aria-label="Search for actions, text, and more"]',
    )!;
  const options = (): HTMLElement[] =>
    Array.from(host.querySelectorAll<HTMLElement>('[role="option"]'));
  const selected = (): string | null | undefined =>
    host
      .querySelector('[role="option"][aria-selected="true"]')
      ?.getAttribute('aria-label');
  const groups = (): (string | null)[] =>
    Array.from(host.querySelectorAll('[role="group"]'), (group) =>
      group.getAttribute('aria-label'),
    );
  const key = (name: string): void => {
    act(() => {
      search().dispatchEvent(
        new KeyboardEvent('keydown', {
          key: name,
          bubbles: true,
          cancelable: true,
        }),
      );
    });
  };
  const query = (value: string): void => {
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(search(), value);
      search().dispatchEvent(new Event('input', { bubbles: true }));
    });
  };

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    designer = fixture();
    const Surface = (): React.ReactElement | null => {
      useDesignerVersion();
      return designer.commandPaletteOpen
        ? React.createElement(CommandPalette)
        : null;
    };
    // The test supplies precisely the Designer members consumed by the palette.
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

  it('focuses search, exposes recent and suggested options and wraps keyboard navigation', () => {
    expect(document.activeElement).toBe(search());
    expect(search().maxLength).toBe(50);
    expect(
      host.querySelector('[role="listbox"]')?.getAttribute('aria-label'),
    ).toBe('Command Palette');
    expect(groups()).toEqual(['Recently Used Action', 'Suggested Actions']);
    expect(selected()).toBe(options()[0].getAttribute('aria-label'));
    key('ArrowUp');
    expect(selected()).toBe(options().at(-1)?.getAttribute('aria-label'));
    key('ArrowDown');
    expect(selected()).toBe(options()[0].getAttribute('aria-label'));
    key('ArrowDown');
    expect(selected()).toBe('Protect Sheet...');
    key('Enter');
    expect(designer.executeSpecial).toHaveBeenCalledExactlyOnceWith(
      'commandPaletteButton',
      null,
    );
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'protectSheet',
      'protectSheet',
    );
    expect(host.querySelector('[role="listbox"]')).toBeNull();
  });

  it('ranks matches, resets the active option on editing and passes trimmed Find With text to Find', () => {
    query('protect');
    expect(designer.searchCommands).toHaveBeenCalledWith('protect', 8);
    expect(groups()).toEqual(['Best Action', 'Actions', 'Find In Worksheet']);
    expect(selected()).toBe('Protect Sheet...');
    key('ArrowDown');
    query('  unlikely-text-123  ');
    expect(options()).toHaveLength(1);
    expect(selected()).toBe('Find With "unlikely-text-123"');
    key('Enter');
    expect(designer.openFind).toHaveBeenCalledExactlyOnceWith(
      'find',
      'unlikely-text-123',
    );
    expect(designer.executeCommand).not.toHaveBeenCalled();
  });

  it('clears the query and restores initial groups without closing, then closes on Escape', () => {
    query('protect');
    act(() =>
      host
        .querySelector<HTMLButtonElement>('button[aria-label="Clear"]')!
        .click(),
    );
    expect(search().value).toBe('');
    expect(document.activeElement).toBe(search());
    expect(groups()).toEqual(['Recently Used Action', 'Suggested Actions']);
    expect(selected()).toBe(options()[0].getAttribute('aria-label'));
    key('Escape');
    expect(designer.executeSpecial).toHaveBeenCalledExactlyOnceWith(
      'commandPaletteButton',
      null,
    );
    expect(designer.executeCommand).not.toHaveBeenCalled();
  });

  it('highlights a hovered option, preserves search focus on press, and executes it on click', () => {
    query('protect');
    const option = options().find(
      (item) => item.getAttribute('aria-label') === 'Unprotect Sheet...',
    )!;
    act(() => {
      option.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    });
    expect(selected()).toBe('Unprotect Sheet...');
    const activeOption = options().find(
      (item) => item.getAttribute('aria-label') === 'Unprotect Sheet...',
    )!;
    const press = new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
    });
    act(() => {
      activeOption.dispatchEvent(press);
    });
    expect(press.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(search());
    expect(designer.executeSpecial).not.toHaveBeenCalled();
    act(() => activeOption.click());
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'unProtectSheet',
      'unProtectSheet',
    );
  });

  it('dismisses on an outside press without executing a command', () => {
    act(() => {
      host
        .querySelector('.gc-designer-command-palette-mask')!
        .dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    });
    expect(designer.executeSpecial).toHaveBeenCalledExactlyOnceWith(
      'commandPaletteButton',
      null,
    );
    expect(designer.executeCommand).not.toHaveBeenCalled();
    expect(host.querySelector('[role="listbox"]')).toBeNull();
  });
});
