// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi, RibbonMenuState } from '../lib/designer-api.ts';
import { RibbonMenu } from '../lib/ribbon/menus.tsx';
import {
  functionCategoryDisplay,
  functionDisplayName,
  moreFunctionCategories,
  ribbonCategories,
  ribbonFunctions,
} from '../lib/function-library.ts';
import { englishResources } from '../lib/resources.ts';
import { resolveText } from '../lib/resolve.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

function fixture(host: HTMLElement) {
  const listeners = new Set<() => void>();
  let version = 0;
  return {
    host,
    resources: englishResources,
    getConfig: () => ({ ribbon: { panels: [] } }),
    getCommand: () => undefined,
    openMenu: null as RibbonMenuState | null,
    _menuOwner: null as HTMLElement | null,
    _menuToggleClosedByPress: false,
    openFunctionArguments: vi.fn(),
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getVersion: () => version,
    invalidate: () => {
      version++;
      listeners.forEach((listener) => listener());
    },
  };
}

describe('Ant Design ribbon function galleries', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let designer: ReturnType<typeof fixture>;
  let nonce = 0;
  const show = (command: string): void =>
    act(() => {
      designer.openMenu = {
        command,
        anchor: new DOMRect(20, 20, 40, 20),
        nonce: ++nonce,
        level: 0,
      };
      designer.invalidate();
    });
  const options = (command: string): HTMLElement[] =>
    Array.from(
      host.querySelectorAll(
        `[role="menuitem"][data-command="ribbon.${command}"]`,
      ),
    );
  const press = (element: HTMLElement): void =>
    act(() => {
      element.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      element.click();
    });

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    designer = fixture(host);
    root = createRoot(host);
    // The fixture supplies the Designer API subset consumed by RibbonMenu.
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as unknown as DesignerApi },
          React.createElement(RibbonMenu),
        ),
      ),
    );
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it.each([...ribbonCategories, ...moreFunctionCategories])(
    'keeps gallery order and canonical selection for $category',
    ({ command, category }) => {
      show(command);
      const names = ribbonFunctions(category);
      expect(
        host.querySelector('[role="menu"]')?.getAttribute('aria-label'),
      ).toBe(functionCategoryDisplay(englishResources, category));
      expect(options(command).map((element) => element.dataset.value)).toEqual(
        names,
      );
      expect(
        options(command).map((element) => element.getAttribute('aria-label')),
      ).toEqual(names.map((name) => functionDisplayName(name)));
      press(options(command)[names.length - 1]);
      expect(designer.openFunctionArguments).toHaveBeenCalledExactlyOnceWith(
        names[names.length - 1],
      );
      expect(designer.openMenu).toBeNull();
    },
  );

  it('opens an anchored More Functions submenu on hover and selects without dismissing first', async () => {
    show('moreFunctions');
    const categories = Array.from(
      host.querySelectorAll<HTMLElement>(
        '[role="menuitem"][aria-haspopup="true"]',
      ),
    );
    expect(categories.map((element) => element.textContent)).toEqual(
      moreFunctionCategories.map((entry) =>
        resolveText(entry.label, englishResources),
      ),
    );
    expect(categories.every((element) => element.querySelector('svg'))).toBe(
      true,
    );
    const category = categories[categories.length - 1];
    await act(async () => {
      category.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    });
    await vi.waitFor(() =>
      expect(options('moreFunctions')).toHaveLength(
        ribbonFunctions('Web').length,
      ),
    );
    expect(category.getAttribute('aria-expanded')).toBe('true');
    expect(
      options('moreFunctions').map((element) => element.dataset.value),
    ).toEqual(ribbonFunctions('Web'));
    press(options('moreFunctions')[0]);
    expect(designer.openFunctionArguments).toHaveBeenCalledExactlyOnceWith(
      ribbonFunctions('Web')[0],
    );
    expect(designer.openMenu).toBeNull();
  });

  it('opens a category on click without dispatching a function', async () => {
    show('moreFunctions');
    const category = Array.from(
      host.querySelectorAll<HTMLElement>(
        '[role="menuitem"][aria-haspopup="true"]',
      ),
    ).at(-1)!;
    press(category);
    await vi.waitFor(() =>
      expect(options('moreFunctions')).toHaveLength(
        ribbonFunctions('Web').length,
      ),
    );
    expect(category.getAttribute('aria-expanded')).toBe('true');
    expect(designer.openFunctionArguments).not.toHaveBeenCalled();
    expect(designer.openMenu?.command).toBe('moreFunctions');
    act(() =>
      options('moreFunctions')[0].dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          keyCode: 27,
          bubbles: true,
        }),
      ),
    );
    expect(designer.openMenu).toBeNull();
    expect(designer.openFunctionArguments).not.toHaveBeenCalled();
  });

  it('supports entering a More Functions submenu with the keyboard', async () => {
    show('moreFunctions');
    const category = Array.from(
      host.querySelectorAll<HTMLElement>(
        '[role="menuitem"][aria-haspopup="true"]',
      ),
    ).at(-1)!;
    act(() => {
      category.focus();
      category.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          keyCode: 39,
          which: 39,
          bubbles: true,
        }),
      );
    });
    await vi.waitFor(() =>
      expect(category.getAttribute('aria-expanded')).toBe('true'),
    );
    await vi.waitFor(() =>
      expect(options('moreFunctions')).toHaveLength(
        ribbonFunctions('Web').length,
      ),
    );
    const option = options('moreFunctions')[0];
    act(() => option.focus());
    expect(document.activeElement).toBe(option);
    act(() =>
      option.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowLeft',
          keyCode: 37,
          which: 37,
          bubbles: true,
        }),
      ),
    );
    await vi.waitFor(() =>
      expect(category.getAttribute('aria-expanded')).toBe('false'),
    );
    expect(designer.openFunctionArguments).not.toHaveBeenCalled();
    expect(designer.openMenu?.command).toBe('moreFunctions');
  });

  it('keeps localized labels separate from the function identifier', () => {
    const language = GC.Spread.CalcEngine.LanguagePackages;
    language.languagePackages('it');
    try {
      show('formulaLookupReference');
      const option = options('formulaLookupReference').find(
        (element) => element.dataset.value === 'VLOOKUP',
      )!;
      expect(option.getAttribute('aria-label')).toBe('CERCA.VERT');
      expect(option.dataset.text).toBe('CERCA.VERT');
      press(option);
      expect(designer.openFunctionArguments).toHaveBeenCalledExactlyOnceWith(
        'VLOOKUP',
      );
    } finally {
      language.languagePackages('');
    }
  });

  it('activates a focused function with Enter and dismisses with Escape or an outside press', () => {
    show('logicalFormula');
    const first = options('logicalFormula')[0];
    act(() => {
      first.focus();
      first.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          keyCode: 13,
          bubbles: true,
        }),
      );
    });
    expect(designer.openFunctionArguments).toHaveBeenCalledExactlyOnceWith(
      'AND',
    );
    expect(designer.openMenu).toBeNull();
    show('logicalFormula');
    act(() =>
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      ),
    );
    expect(designer.openMenu).toBeNull();
    show('moreFunctions');
    act(() =>
      host.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true })),
    );
    expect(designer.openMenu).toBeNull();
    expect(designer.openFunctionArguments).toHaveBeenCalledTimes(1);
  });
});
