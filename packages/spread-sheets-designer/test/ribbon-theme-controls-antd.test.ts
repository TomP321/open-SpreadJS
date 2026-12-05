// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import type { DesignerApi, RibbonMenuState } from '../lib/designer-api.ts';
import { DesignerContext, useDesignerVersion } from '../lib/store.ts';
import { ThemeControl } from '../lib/ribbon/theme-controls/ThemeControl.tsx';
import {
  ThemeGalleryMenu,
  PivotStyleGalleryMenu,
} from '../lib/ribbon/theme-galleries.tsx';
import { englishResources } from '../lib/resources.ts';
import { stubCanvas2d } from './canvas-stub.js';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
stubCanvas2d();

describe('Ant Design ribbon theme controls', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let workbook: GC.Spread.Sheets.Workbook;
  const executeCommand = vi.fn();
  const executeSpecial = vi.fn();
  const setDefaultPivotTheme = vi.fn();
  const duplicatePivotTheme = vi.fn();
  const deletePivotTheme = vi.fn();
  const showNewPivotTableStyleDialog = vi.fn();
  let designer: DesignerApi;
  const named = (role: string, name: string): HTMLElement => {
    const item = [
      ...host.querySelectorAll<HTMLElement>(`[role="${role}"]`),
    ].find(
      (element) =>
        element.getAttribute('aria-label') === name ||
        element.textContent?.trim() === name,
    );
    expect(item, name).toBeDefined();
    return item!;
  };
  const click = (role: string, name: string): void =>
    act(() => named(role, name).click());
  const context = (name: string): void =>
    act(() => {
      named('menuitemradio', name).dispatchEvent(
        new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
      );
    });
  const render = (component: React.ReactElement): void => {
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer },
          component,
        ),
      ),
    );
  };
  beforeEach(() => {
    vi.clearAllMocks();
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(2);
    const listeners = new Set<() => void>();
    let version = 0;
    // Real Designer theme methods, with only the host/subscription and unrelated commands supplied by the fixture.
    designer = Object.assign(Object.create(Designer.prototype), {
      host,
      gc: GC,
      resources: englishResources,
      getWorkbook: () => workbook,
      openMenu: null as RibbonMenuState | null,
      _menuOwner: null,
      _menuToggleClosedByPress: false,
      executeCommand,
      executeSpecial,
      setDefaultPivotTheme,
      duplicatePivotTheme,
      deletePivotTheme,
      showNewPivotTableStyleDialog,
      activePivot: () => ({ getThemeName: () => 'Light1' }),
      subscribe: (listener: () => void) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      getVersion: () => version,
      invalidate: () => {
        version++;
        listeners.forEach((listener) => listener());
      },
    });
  });
  afterEach(() => {
    act(() => root.unmount());
    workbook.destroy();
    host.remove();
  });

  it('anchors the Themes gallery on its named combobox and applies a theme to every sheet', () => {
    const Surface = (): React.ReactElement => {
      useDesignerVersion();
      return React.createElement(
        React.Fragment,
        null,
        React.createElement(ThemeControl, {
          name: 'ThemeSetting',
          title: 'Themes',
        }),
        designer.openMenu &&
          React.createElement(ThemeGalleryMenu, {
            command: designer.openMenu.command,
          }),
      );
    };
    render(React.createElement(Surface));
    const control = named('combobox', 'Themes');
    expect(control.getAttribute('aria-expanded')).toBe('false');
    act(() => control.querySelector('button')!.click());
    expect(designer._menuOwner).toBe(control);
    expect(control.getAttribute('aria-expanded')).toBe('true');
    click('menuitem', 'Civic');
    expect(designer.openMenu).toBeNull();
    for (const sheet of workbook.sheets)
      expect(sheet.currentTheme().name()).toBe('Civic');
  });

  it('opens the separate Colors and Fonts galleries (no command dispatch: the command only reported a protected-sheet error)', () => {
    render(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(ThemeControl, {
          name: 'ThemeColors',
          title: 'Theme Colors',
        }),
        React.createElement(ThemeControl, {
          name: 'ThemeFonts',
          title: 'Theme Fonts',
        }),
      ),
    );
    act(() =>
      named('combobox', 'Theme Colors').querySelector('button')!.click(),
    );
    expect(designer.openMenu?.command).toBe('ThemeColors');
    act(() => {
      designer.openMenu = null;
      designer.invalidate();
    });
    act(() =>
      named('combobox', 'Theme Fonts').querySelector('button')!.click(),
    );
    expect(designer.openMenu?.command).toBe('ThemeFonts');
    expect(executeCommand).not.toHaveBeenCalled();
  });

  it('changes only the selected scheme or font on all sheets', () => {
    designer.applyWorkbookTheme('Civic');
    render(React.createElement(ThemeGalleryMenu, { command: 'ThemeColors' }));
    click('menuitem', 'Aspect');
    for (const sheet of workbook.sheets) {
      expect(sheet.currentTheme().colors().name()).toBe('Aspect');
      expect(sheet.currentTheme().font().name()).toBe('Georgia');
    }
    render(React.createElement(ThemeGalleryMenu, { command: 'ThemeFonts' }));
    click('menuitem', 'Office');
    for (const sheet of workbook.sheets) {
      expect(sheet.currentTheme().colors().name()).toBe('Aspect');
      expect(sheet.currentTheme().font().name()).toBe('Office');
    }
  });

  it('keeps built-in style selection and applies the original style id', () => {
    render(React.createElement(PivotStyleGalleryMenu));
    expect(named('menuitemradio', 'Light1').getAttribute('aria-checked')).toBe(
      'true',
    );
    click('menuitemradio', 'Light2');
    expect(executeSpecial).toHaveBeenLastCalledWith(
      'pivotTableStyle',
      'light2',
    );
    context('Light1');
    act(() =>
      host.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })),
    );
    expect(
      host.querySelector('[role=menu][aria-label="Pivot table style actions"]'),
    ).toBeNull();
    context('Light1');
    expect(
      [...host.querySelectorAll('[role=menuitem]')].map((item) =>
        item.textContent?.trim(),
      ),
    ).toContain('Duplicate...');
    expect(
      [...host.querySelectorAll('[role=menuitem]')].map((item) =>
        item.textContent?.trim(),
      ),
    ).not.toContain('Modify...');
    click('menuitem', 'Duplicate...');
    expect(duplicatePivotTheme).toHaveBeenCalledWith('light1', true);
  });

  it('retains the custom style actions and footer command payloads', () => {
    const custom = new GC.Spread.Pivot.PivotTableTheme();
    custom.name('My Style');
    workbook.customPivotTableThemes.add(custom);
    render(React.createElement(PivotStyleGalleryMenu));
    context('My Style');
    click('menuitem', 'Set As Default');
    expect(setDefaultPivotTheme).toHaveBeenCalledWith('My Style');
    context('My Style');
    click('menuitem', 'Modify...');
    expect(showNewPivotTableStyleDialog).toHaveBeenCalledWith('My Style');
    context('My Style');
    click('menuitem', 'Delete');
    expect(deletePivotTheme).toHaveBeenCalledWith('My Style');
    context('My Style');
    click('menuitem', 'Apply');
    expect(executeSpecial).toHaveBeenLastCalledWith(
      'pivotTableStyle',
      'My Style',
    );
    click('menuitem', 'Clear');
    expect(executeSpecial).toHaveBeenLastCalledWith(
      'clearPivotTableStyle',
      null,
    );
  });
});
